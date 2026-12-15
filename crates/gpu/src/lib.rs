pub fn validate_wgsl(source: &str) -> Result<(), String> {
    let module = naga::front::wgsl::parse_str(source).map_err(|e| e.emit_to_string(source))?;
    naga::valid::Validator::new(naga::valid::ValidationFlags::all(), naga::valid::Capabilities::empty())
        .validate(&module).map_err(|e| e.to_string())?;
    Ok(())
}
pub async fn probe() -> Result<String, String> {
    let instance = wgpu::Instance::default();
    let adapter = instance.request_adapter(&wgpu::RequestAdapterOptions::default()).await.ok_or("no GPU adapter")?;
    let (device, queue) = adapter.request_device(&wgpu::DeviceDescriptor {
        label: Some("cryo-probe"), required_features: wgpu::Features::empty(),
        required_limits: wgpu::Limits::downlevel_defaults(),
    }, None).await.map_err(|e| e.to_string())?;
    let texture = device.create_texture(&wgpu::TextureDescriptor {
        label: Some("probe"), size: wgpu::Extent3d { width: 4, height: 4, depth_or_array_layers: 1 },
        mip_level_count: 1, sample_count: 1, dimension: wgpu::TextureDimension::D2,
        format: wgpu::TextureFormat::Rgba8Unorm, usage: wgpu::TextureUsages::RENDER_ATTACHMENT, view_formats: &[],
    });
    let view = texture.create_view(&Default::default());
    let mut encoder = device.create_command_encoder(&Default::default());
    {
        let _pass = encoder.begin_render_pass(&wgpu::RenderPassDescriptor {
            label: Some("clear"), color_attachments: &[Some(wgpu::RenderPassColorAttachment {
                view: &view, resolve_target: None, ops: wgpu::Operations { load: wgpu::LoadOp::Clear(wgpu::Color::BLUE), store: wgpu::StoreOp::Store }
            })], depth_stencil_attachment: None, timestamp_writes: None, occlusion_query_set: None,
        });
    }
    queue.submit(Some(encoder.finish())); device.poll(wgpu::Maintain::Wait);
    Ok(adapter.get_info().name)
}
#[cfg(test)] mod tests { use super::*; #[test] fn shader() { assert!(validate_wgsl(include_str!("../../../assets/shaders/aurora.wgsl")).is_ok()); assert!(validate_wgsl("invalid").is_err()); } }

#[derive(Debug)]
pub struct ReadbackReport {
    pub adapter: String,
    pub device_type: String,
    pub frames: usize,
    pub elapsed_ms: f64,
}
// Includes submission, synchronization and mapping; not pure GPU timestamp timing.
pub async fn readback_benchmark(frames: usize) -> Result<ReadbackReport, String> {
    if !(1..=16).contains(&frames) { return Err("frames must be 1..=16".into()); }
    let instance = wgpu::Instance::default();
    let adapter = instance.request_adapter(&wgpu::RequestAdapterOptions::default()).await.ok_or("no GPU adapter")?;
    let info = adapter.get_info();
    let (device, queue) = adapter.request_device(&wgpu::DeviceDescriptor {
        label: Some("readback"), required_features: wgpu::Features::empty(),
        required_limits: wgpu::Limits::downlevel_defaults(),
    }, None).await.map_err(|e| e.to_string())?;
    const W: u32 = 64;
    const H: u32 = 64;
    let size = wgpu::Extent3d { width: W, height: H, depth_or_array_layers: 1 };
    let texture = device.create_texture(&wgpu::TextureDescriptor {
        label: Some("readback"), size, mip_level_count: 1, sample_count: 1,
        dimension: wgpu::TextureDimension::D2, format: wgpu::TextureFormat::Rgba8Unorm,
        usage: wgpu::TextureUsages::RENDER_ATTACHMENT | wgpu::TextureUsages::COPY_SRC, view_formats: &[],
    });
    let view = texture.create_view(&Default::default());
    let buffer = device.create_buffer(&wgpu::BufferDescriptor {
        label: Some("pixels"), size: (W*H*4) as u64,
        usage: wgpu::BufferUsages::COPY_DST | wgpu::BufferUsages::MAP_READ, mapped_at_creation: false,
    });
    let start = std::time::Instant::now();
    for frame in 0..frames {
        let color = if frame % 2 == 0 { wgpu::Color::BLUE } else { wgpu::Color::RED };
        let expected = if frame % 2 == 0 { [0u8,0,255,255] } else { [255u8,0,0,255] };
        let mut encoder = device.create_command_encoder(&Default::default());
        {
            let _pass = encoder.begin_render_pass(&wgpu::RenderPassDescriptor {
                label: Some("readback clear"), color_attachments: &[Some(wgpu::RenderPassColorAttachment {
                    view: &view, resolve_target: None, ops: wgpu::Operations { load: wgpu::LoadOp::Clear(color), store: wgpu::StoreOp::Store }
                })], depth_stencil_attachment: None, timestamp_writes: None, occlusion_query_set: None,
            });
        }
        encoder.copy_texture_to_buffer(
            wgpu::ImageCopyTexture { texture: &texture, mip_level: 0, origin: wgpu::Origin3d::ZERO, aspect: wgpu::TextureAspect::All },
            wgpu::ImageCopyBuffer { buffer: &buffer, layout: wgpu::ImageDataLayout { offset: 0, bytes_per_row: Some(W*4), rows_per_image: Some(H) } },
            size,
        );
        queue.submit(Some(encoder.finish()));
        let slice = buffer.slice(..);
        let (tx, rx) = std::sync::mpsc::channel();
        slice.map_async(wgpu::MapMode::Read, move |result| { let _ = tx.send(result); });
        device.poll(wgpu::Maintain::Wait);
        rx.recv_timeout(std::time::Duration::from_secs(5)).map_err(|e| e.to_string())?.map_err(|e| e.to_string())?;
        let data = slice.get_mapped_range();
        let correct = data.len() == (W*H*4) as usize && data.chunks_exact(4).all(|p| p == expected.as_slice());
        drop(data);
        buffer.unmap();
        if !correct { return Err(format!("pixel mismatch at frame {frame}")); }
    }
    Ok(ReadbackReport { adapter: info.name, device_type: format!("{:?}", info.device_type), frames, elapsed_ms: start.elapsed().as_secs_f64()*1000.0 })
}
#[cfg(test)]
mod readback_tests {
    #[test] fn rejects_unbounded_frames() {
        for n in [0,17] { assert!(pollster::block_on(super::readback_benchmark(n)).is_err()); }
    }
}
