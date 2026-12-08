/* Voxel LED (castle perspective): static assets generated once by
   scripts/voxel_build.py
   (public/voxel/led-off.svg + led-on.svg). The lit image sits over the
   dark one; .voxel-led-on in index.css blinks it and adds the glow. */
const VoxelLed = () => (
  <span aria-hidden="true" className="relative inline-block shrink-0 w-[13px] h-[26px]">
    <img src="/voxel/led-off.svg" alt="" width={13} height={26} className="absolute inset-0" />
    <img src="/voxel/led-on.svg" alt="" width={13} height={26} className="voxel-led-on absolute inset-0" />
  </span>
);

export default VoxelLed;
