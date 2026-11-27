export type ChargePointStatus =
  | "Disponible"
  | "Occupee"
  | "HorsService"
  | "Maintenance"
  | "Deconnectee"
  | "Defaut";

export interface ChargePoint {
  id: string;
  nom: string;
  reference: string;
  numeroSerie: string;
  modele: string;
  fabricant: string;
  adresse: string;
  latitude: number;
  longitude: number;
  versionFirmware: string;
  versionOcpp: "1.6" | "2.0.1";
  nombreConnecteurs: number;
  puissance: number;
  etat: ChargePointStatus;
}
