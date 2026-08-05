import { supabaseAdmin } from "../lib/supabaseAdmin.js";

export class StorageService {
  /**
   * Upload image buffer to Supabase Storage bucket 'advisory-photos'
   */
  static async uploadAdvisoryImage(params: {
    userId: string;
    buffer: Buffer;
    mimeType: string;
    originalName: string;
  }): Promise<string> {
    try {
      const ext = params.originalName.split(".").pop() || "jpg";
      const filename = `${params.userId}/${Date.now()}_${Math.random().toString(36).substring(7)}.${ext}`;

      const { data, error } = await supabaseAdmin.storage
        .from("advisory-photos")
        .upload(filename, params.buffer, {
          contentType: params.mimeType,
          upsert: true,
        });

      if (error) {
        console.warn("Supabase storage upload returned error, falling back to data URL:", error.message);
        return `data:${params.mimeType};base64,${params.buffer.toString("base64")}`;
      }

      const { data: publicUrlData } = supabaseAdmin.storage
        .from("advisory-photos")
        .getPublicUrl(filename);

      return publicUrlData.publicUrl;
    } catch (err) {
      console.warn("Storage upload failed, using inline base64 fallback URL:", err);
      return `data:${params.mimeType};base64,${params.buffer.toString("base64")}`;
    }
  }
}
