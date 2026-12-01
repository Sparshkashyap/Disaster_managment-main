import { apiClient } from '../api/client';
export const realUploadService = { async presign(fileName:string, contentType:'image/jpeg'|'image/png'|'image/webp', size:number): Promise<{uploadUrl:string;key:string;url:string}> { const {data}=await apiClient.post('/uploads/presign',{fileName,contentType,size}); return data.data; } };
