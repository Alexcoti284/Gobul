// The drawing scripts bundle the 3D models as data.
declare module "*.glb" {
  const url: string;
  export default url;
}
