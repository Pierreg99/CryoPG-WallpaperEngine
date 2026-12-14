//! Deterministic scene lifecycle and resource policy.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Scene { Static, Video, Shader, ThreeD, Audio }
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum State { Stopped, Playing, Paused }
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Policy { pub fps: u32, pub pause_on_battery: bool, pub pause_when_hidden: bool }
impl Default for Policy {
    fn default() -> Self { Self { fps: 30, pause_on_battery: true, pause_when_hidden: true } }
}
impl Policy {
    pub fn validate(self) -> Result<Self, &'static str> {
        if (1..=120).contains(&self.fps) { Ok(self) } else { Err("fps must be 1..=120") }
    }
    pub fn frame_budget_ms(self) -> f64 { 1000.0 / self.fps.max(1) as f64 }
    pub fn allows(self, battery: bool, hidden: bool) -> bool {
        !(battery && self.pause_on_battery || hidden && self.pause_when_hidden)
    }
}
#[derive(Debug)]
pub struct Runtime { pub scene: Scene, pub state: State, pub policy: Policy, pub ticks: u64 }
impl Runtime {
    pub fn new(scene: Scene, policy: Policy) -> Result<Self, &'static str> {
        Ok(Self { scene, state: State::Stopped, policy: policy.validate()?, ticks: 0 })
    }
    pub fn play(&mut self) { self.state = State::Playing; }
    pub fn pause(&mut self) { if self.state == State::Playing { self.state = State::Paused; } }
    pub fn stop(&mut self) { self.state = State::Stopped; self.ticks = 0; }
    pub fn tick(&mut self, battery: bool, hidden: bool) -> bool {
        if self.state != State::Playing || !self.policy.allows(battery, hidden) { return false; }
        self.ticks = self.ticks.saturating_add(1); true
    }
}
pub fn validate_asset_path(path: &str) -> bool {
    !path.is_empty() && path.len() <= 240 && !path.contains(['\\', ':', '\0'])
        && path.split('/').all(|part| !part.is_empty() && part != "." && part != ".."
            && part.bytes().all(|b| b.is_ascii_alphanumeric() || b"._-".contains(&b)))
}
pub fn rms(samples: &[f32]) -> f32 {
    if samples.is_empty() { return 0.0; }
    (samples.iter().map(|x| if x.is_finite() { x.clamp(-1.0,1.0).powi(2) } else { 0.0 }).sum::<f32>() / samples.len() as f32).sqrt()
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test] fn lifecycle() {
        let mut r = Runtime::new(Scene::Shader, Policy::default()).unwrap();
        assert!(!r.tick(false,false)); r.play(); assert!(r.tick(false,false));
        assert!(!r.tick(true,false)); assert!(!r.tick(false,true)); r.pause();
        assert!(!r.tick(false,false)); assert_eq!(r.ticks,1); r.stop(); assert_eq!(r.ticks,0);
    }
    #[test] fn budgets() { assert!(Policy { fps: 0, ..Policy::default() }.validate().is_err()); assert_eq!(Policy { fps: 60, ..Policy::default() }.frame_budget_ms(), 1000.0/60.0); }
    #[test] fn paths() { assert!(validate_asset_path("scenes/demo.wgsl")); for s in ["../bad","/root","a//b","C:/file","a\\b","a/./b","a%2fb"] { assert!(!validate_asset_path(s), "{s}"); } }
    #[test] fn audio() { assert_eq!(rms(&[]),0.0); assert_eq!(rms(&[-1.0,1.0]),1.0); assert_eq!(rms(&[f32::NAN]),0.0); }
}
