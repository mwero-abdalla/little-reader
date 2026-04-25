import { getString, setString } from '@/shared/storage/asyncStorage';
import { storageKeys } from '@/shared/storage/keys';

export async function getParentPin() {
  return getString(storageKeys.parentPin);
}

export async function setParentPin(pin: string) {
  await setString(storageKeys.parentPin, pin);
}

export async function hasParentPin() {
  const pin = await getParentPin();
  return Boolean(pin);
}

export async function verifyParentPin(inputPin: string) {
  const pin = await getParentPin();
  if (!pin) {
    return false;
  }

  return pin === inputPin;
}
