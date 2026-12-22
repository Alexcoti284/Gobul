// Runs in the browser. Shrinks the photo before sending it: phone photos are
// several MB and coverage by the water is poor. It also drops the EXIF data
// before it leaves the phone (the server does it again).
export async function shrinkPhoto(file: Blob, maxSide = 1600) {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.85),
  );
  if (!blob) throw new Error("The browser could not encode the photo");
  return new File([blob], "photo.jpg", { type: "image/jpeg" });
}
