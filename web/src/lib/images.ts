import { withBase } from "./env";

export const itemImage = (id: string, opts: { width?: number; quality?: number } = {}) =>
  withBase(`/proxy/Items/Images/Primary?id=${encodeURIComponent(id)}&fillWidth=${opts.width ?? 400}&quality=${opts.quality ?? 90}`);

export const backdropImage = (id: string, opts: { width?: number; quality?: number; blur?: number } = {}) =>
  withBase(
    `/proxy/Items/Images/Backdrop?id=${encodeURIComponent(id)}&fillWidth=${opts.width ?? 1280}&quality=${opts.quality ?? 80}${
      opts.blur ? `&blur=${opts.blur}` : ""
    }`,
  );

export const userImage = (id: string, width = 120) =>
  withBase(`/proxy/Users/Images/Primary?id=${encodeURIComponent(id)}&fillWidth=${width}&quality=90`);

export const deviceImage = (name: string) =>
  withBase(`/proxy/web/assets/img/devices/?devicename=${encodeURIComponent(name)}`);
