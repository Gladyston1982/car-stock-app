import { getStorage, ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";

/**
 * Sobe a imagem local para o Firebase Storage e retorna a URL pública.
 * @param localUri URI retornada pelo ImagePicker (file:///... ou blob:)
 * @param vehicleId id do documento no Firestore
 */
export async function uploadVehiclePhoto(localUri: string, vehicleId: string): Promise<string> {
  // Em RN/Expo, fetch -> blob funciona em mobile e web
  const resp = await fetch(localUri);
  const blob = await resp.blob();

  const storage = getStorage();
  const storageRef = ref(storage, `vehicles/${vehicleId}.jpg`);

  await new Promise<void>((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, blob);
    task.on(
      "state_changed",
      () => {},
      (err) => reject(err),
      () => resolve()
    );
  });

  const url = await getDownloadURL(storageRef);
  return url;
}
