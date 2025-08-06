import { Badge } from "react-bootstrap";
import { CreditCardFill, HouseDoorFill, GeoAltFill } from "react-bootstrap-icons";
import { EAddressType, getAddressTypeLabel } from "../interfaces/Address";

export const getAddressIcon = (type: EAddressType) => {
  switch (type) {
    case EAddressType.Billing: return <CreditCardFill className="me-2" />;
    case EAddressType.Picking: return <HouseDoorFill className="me-2" />;
    case EAddressType.Delivery: return <HouseDoorFill className="me-2" />;
    default: return <GeoAltFill className="me-2" />;
  }
};

export const getAddressBadge = (type: EAddressType) => {
  switch (type) {
    case EAddressType.Billing: return <Badge bg="success">{getAddressTypeLabel(type)}</Badge>;
    case EAddressType.Picking: return <Badge bg="primary">{getAddressTypeLabel(type)}</Badge>;
    case EAddressType.Delivery: return <Badge bg="warning" text="dark">{getAddressTypeLabel(type)}</Badge>;
    default: return <Badge bg="secondary">Other</Badge>;
  }
};

export const base64ToFile  = (base64String: string, filename: string): File => {
  const arr = base64String.split(',');
  const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/png';
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);

  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }

  return new File([u8arr], filename, { type: mime });
}

