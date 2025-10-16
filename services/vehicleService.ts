// services/vehicleService.ts
import { db } from "./firebase";
import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  serverTimestamp,
  where,
  limit,
  QueryConstraint,
} from "firebase/firestore";
import type { Vehicle, VehicleInput } from "../types/vehicle";

const COL = collection(db, "vehicles");

function fromDoc(d: any): Vehicle {
  const data = d.data() || {};
  return {
    id: d.id,
    marca: data.marca ?? "",
    modelo: data.modelo ?? "",
    ano: data.ano ?? null,
    valor: data.valor ?? null,
    ipva_pago: data.ipva_pago ?? 0,
    vendido: data.vendido ?? 0,
    revisao: data.revisao ?? null,
    comentarios: data.comentarios ?? null,
    cliente_nome: data.cliente_nome ?? null,
    cliente_contato: data.cliente_contato ?? null,
    created_at: data.created_at?.toDate?.()?.toISOString?.() ?? null,
    photo_url: data.photo_url ?? null,
    photo_base64: data.photo_base64 ?? null,
  };
}

export async function listVehicles(): Promise<Vehicle[]> {
  const q = query(COL, orderBy("created_at", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map(fromDoc);
}

export async function getVehicle(id: string): Promise<Vehicle | null> {
  const ref = doc(db, "vehicles", id);
  const d = await getDoc(ref);
  return d.exists() ? fromDoc(d) : null;
}

export async function createVehicle(v: VehicleInput) {
  await addDoc(COL, {
    marca: v.marca,
    modelo: v.modelo,
    ano: v.ano ?? null,
    valor: v.valor ?? null,
    ipva_pago: v.ipva_pago ?? 0,
    vendido: v.vendido ?? 0,
    revisao: v.revisao ?? null,
    comentarios: v.comentarios ?? null,
    cliente_nome: v.cliente_nome ?? null,
    cliente_contato: v.cliente_contato ?? null,
    photo_url: v.photo_url ?? null,
    photo_base64: v.photo_base64 ?? null,
    created_at: serverTimestamp(),
  });
}

export async function updateVehicle(id: string, v: VehicleInput) {
  const refDoc = doc(db, "vehicles", id);

  // Atenção: só inclui campos *definidos* no update para não apagar dados sem querer
  const payload: any = {
    marca: v.marca,
    modelo: v.modelo,
    ano: v.ano ?? null,
    valor: v.valor ?? null,
    ipva_pago: v.ipva_pago ?? 0,
    vendido: v.vendido ?? 0,
    revisao: v.revisao ?? null,
    comentarios: v.comentarios ?? null,
    cliente_nome: v.cliente_nome ?? null,
    cliente_contato: v.cliente_contato ?? null,
  };

  if (typeof v.photo_url !== "undefined") payload.photo_url = v.photo_url;
  if (typeof v.photo_base64 !== "undefined") payload.photo_base64 = v.photo_base64;

  await updateDoc(refDoc, payload);
}

export async function deleteVehicle(id: string) {
  const refDoc = doc(db, "vehicles", id);
  await deleteDoc(refDoc);
}

export async function existsVehicleBasic(
  marca: string,
  modelo: string,
  ano?: number | null
): Promise<boolean> {
  const constraints: QueryConstraint[] = [
    where("marca", "==", marca.trim()),
    where("modelo", "==", modelo.trim()),
  ];
  if (typeof ano === "number") constraints.push(where("ano", "==", ano));
  constraints.push(limit(1));
  const q = query(COL, ...constraints);
  const snap = await getDocs(q);
  return !snap.empty;
}
