export const STATUSES = [
  'PENDING',
  'IN TRANSIT',
  'ON HOLD',
  'OUT FOR DELIVERY',
  'DELIVERED',
  'PICKED UP',
] as const;

export type ShipmentStatus = (typeof STATUSES)[number];

export interface TrackingEvent {
  time: string;
  title: string;
  loc: string;
}

export interface InvoicePayment {
  id: string;
  date: string;
  amount: number;
  method: string;
  note: string;
}

/** Package position on its route (see lib/movement.ts). */
export interface Movement {
  /** Kilometres covered when `since` was set (or in total, when not moving). */
  km: number;
  /** ISO time it started moving; null when stopped. */
  since: string | null;
  /** Speed while moving. */
  kmh: number;
}

export interface Shipment {
  id: string;
  service: string;
  origin: string;
  destination: string;
  eta: string;
  weight: string;
  status: ShipmentStatus | string;
  shipperName: string;
  shipperPhone: string;
  shipperEmail: string;
  shipperAddress: string;
  receiverName: string;
  receiverPhone: string;
  receiverEmail: string;
  receiverAddress: string;
  shipDate: string;
  deliveryTime: string;
  pieceType: string;
  description: string;
  /** Reason shown on the map while the shipment is ON HOLD. */
  holdNote?: string;
  invoiceTotal: number;
  payments: InvoicePayment[];
  events: TrackingEvent[];
  movement?: Movement;
}

export const emptyShipment = (): Shipment => ({
  id: '',
  service: '',
  origin: '',
  destination: '',
  eta: '',
  weight: '',
  status: 'PENDING',
  shipperName: '',
  shipperPhone: '',
  shipperEmail: '',
  shipperAddress: '',
  receiverName: '',
  receiverPhone: '',
  receiverEmail: '',
  receiverAddress: '',
  shipDate: '',
  deliveryTime: '',
  pieceType: '',
  description: '',
  invoiceTotal: 0,
  payments: [],
  events: [],
});
