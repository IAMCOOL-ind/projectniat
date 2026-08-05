import React, { useState, useRef } from "react";
import { useLanguage } from "../../i18n/LanguageContext.js";
import { UploadCloud, Image as ImageIcon, X } from "lucide-react";

interface ImageUploadDropzoneProps {
  onFileSelect: (file: File | null) => void;
  selectedFile: File | null;
}

export const ImageUploadDropzone: React.FC<ImageUploadDropzoneProps> = ({
  onFileSelect,
  selectedFile,
}) => {
  const { t } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file (JPEG/PNG)");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      alert("File size exceeds 8MB limit");
      return;
    }

    onFileSelect(file);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleRemove = () => {
    onFileSelect(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
        {t("advisory.upload_photo")}
      </label>

      {previewUrl && selectedFile ? (
        <div className="relative rounded-xl overflow-hidden border border-agri-500/40 bg-slate-900 p-2 group">
          <img
            src={previewUrl}
            alt="Plant crop preview"
            className="w-full h-64 object-cover rounded-lg"
          />
          <div className="absolute top-4 right-4 flex items-center space-x-2">
            <button
              type="button"
              onClick={handleRemove}
              className="p-2 bg-slate-950/80 hover:bg-red-950 text-slate-200 hover:text-red-400 rounded-full backdrop-blur-md border border-slate-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="p-2 text-xs text-slate-300 flex items-center justify-between">
            <span className="truncate max-w-[200px]">{selectedFile.name}</span>
            <span>{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</span>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-slate-700 hover:border-agri-500 rounded-2xl bg-slate-900/60 hover:bg-slate-900 cursor-pointer transition-all duration-200 text-center group"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
          <div className="p-4 bg-slate-800 rounded-full text-agri-400 group-hover:scale-110 transition-transform mb-3">
            <UploadCloud className="w-8 h-8" />
          </div>
          <p className="text-sm font-semibold text-slate-200">{t("advisory.drag_photo")}</p>
          <p className="text-xs text-slate-400 mt-1">{t("advisory.photo_hint")}</p>
        </div>
      )}
    </div>
  );
};
