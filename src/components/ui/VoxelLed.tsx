const VoxelLed = () => (
  <span aria-hidden="true" className="relative inline-block shrink-0 w-[13px] h-[26px]">
    <img src="/voxel/led-off.svg" alt="" width={13} height={26} className="absolute inset-0" />
    <img src="/voxel/led-on.svg" alt="" width={13} height={26} className="voxel-led-on absolute inset-0" />
  </span>
);

export default VoxelLed;
