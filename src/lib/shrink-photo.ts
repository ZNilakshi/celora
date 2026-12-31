/** Makes a phone photo smaller before it is sent. Drawing it again also removes the location saved inside it. */
export async function shrinkPhoto(file: File, longestSide: number, name: string): Promise<File | null> {
  try {
    const picture = await createImageBitmap(file);
    const scale = Math.min(1, longestSide / Math.max(picture.width, picture.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(picture.width * scale);
    canvas.height = Math.round(picture.height * scale);
    canvas.getContext("2d")?.drawImage(picture, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.85));
    return blob && new File([blob], name, { type: "image/jpeg" });
  } catch {
    return null;
  }
}
