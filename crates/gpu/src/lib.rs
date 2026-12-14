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
