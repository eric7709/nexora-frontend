export const apiPath = (path: string) => path.startsWith("/") ? path : `/${path}`;
