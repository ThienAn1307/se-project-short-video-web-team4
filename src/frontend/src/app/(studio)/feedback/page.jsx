"use client";

import React, { useState, useRef } from 'react';
import { useAuth } from "../../../context/AuthContext";
import { 
  Upload,
  X,
  Plus,
  Image as ImageIcon
} from 'lucide-react';

export default function FeedbackPage() {
  const [summary, setSummary] = useState('');
  const [email, setEmail] = useState('');
  const [description, setDescription] = useState('');
  const [files, setFiles] = useState([]);
  const { user } = useAuth();
  
  const fileInputRef = useRef(null);

  // Xử lý chọn file
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const newFiles = Array.from(e.target.files);
      if (files.length + newFiles.length <= 4) {
         setFiles([...files, ...newFiles]);
      }
    }
  };

  const removeFile = (index) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const isFormValid = summary.length > 0 && description.length > 0;

  return (
    <div className="w-full bg-[#F8F8F8] min-h-screen font-sans">
      
      {/* Header */}
      <header className="sticky top-0 bg-white z-20 px-8 py-3 flex justify-end items-center border-b border-gray-200">
         <a href={user?.id ? `/profile/${user.id}` : "/login"} className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-all">
            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center border border-gray-300 overflow-hidden">
                <img
                    src={user?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.username || 'user'}`}
                    alt={user?.display_name || "Hồ sơ"}
                    className="w-full h-full object-cover"
                />
            </div>
        </a>
      </header>

      {/* Main Content */}
      <main className="mt-8 max-w-7xl mx-auto space-y-6 lg:px-10">

        <div className="space-y-8 bg-white shadow-sm border border-gray-200 p-8 rounded-xl">
            {/* Title */}
                <h1 className="text-2xl font-bold text-gray-900 mb-6">Chia sẻ phản hồi của bạn</h1>

          {/* Feedback Summary */}
          <div className="space-y-2">
             <label className="block text-sm font-bold text-gray-900">
               Tóm tắt phản hồi <span className="text-[#FE2C55]">*</span>
             </label>
             <div className="relative">
               <input 
                 type="text" 
                 value={summary}
                 onChange={(e) => setSummary(e.target.value)}
                 maxLength={100}
                 className="w-full bg-white border border-gray-300 rounded-md px-4 py-3 text-sm focus:outline-none focus:border-gray-500 transition-colors"
               />
               <span className="absolute right-4 top-3.5 text-xs text-gray-400">
                 {summary.length}/100
               </span>
             </div>
          </div>

          {/* Email */}
          <div className="space-y-2">
             <label className="block text-sm font-bold text-gray-900">
               Email của bạn
             </label>
             <p className="text-xs text-gray-500 mb-2">
               Vui lòng để lại email trong trường hợp chúng tôi cần phản hồi. Thông tin được chia sẻ sẽ chỉ được sử dụng để trả lời báo cáo của bạn.
             </p>
             <input 
               type="email" 
               value={email}
               onChange={(e) => setEmail(e.target.value)}
               className="w-full bg-white border border-gray-300 rounded-md px-4 py-3 text-sm focus:outline-none focus:border-gray-500 transition-colors"
             />
          </div>

          {/* Tell us more (Description) */}
          <div className="space-y-2">
             <label className="block text-sm font-bold text-gray-900">
               Mô tả chi tiết
             </label>
             <p className="text-xs text-gray-500 mb-2">
               Vui lòng cung cấp càng nhiều chi tiết càng tốt
             </p>
             <div className="relative">
               <textarea 
                 rows={6}
                 value={description}
                 onChange={(e) => setDescription(e.target.value)}
                 maxLength={1000}
                 className="w-full bg-white border border-gray-300 rounded-md px-4 py-3 text-sm focus:outline-none focus:border-gray-500 transition-colors resize-none"
               />
               <span className="absolute right-4 bottom-3 text-xs text-gray-400">
                 {description.length}/1000
               </span>
             </div>
          </div>

          {/* Attach screenshot */}
          <div className="space-y-2">
             <label className="block text-sm font-bold text-gray-900">
               Đính kèm ảnh chụp màn hình
             </label>
             <p className="text-xs text-gray-500 mb-2">
               Bạn có thể tải lên tối đa 4 ảnh chụp màn hình liên quan đến phản hồi của bạn. Các loại tệp được hỗ trợ: JPEG, PNG, WEBP, GIF, TIFF và HEIC
             </p>
             
             <div className="flex flex-wrap gap-4 mt-3">
                {files.map((file, index) => (
                  <div key={index} className="w-24 h-24 rounded-md border border-gray-200 overflow-hidden relative group">
                    <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                       <ImageIcon size={24} className="text-gray-400"/>
                       {/* Nếu muốn hiện preview ảnh thật thì dùng URL.createObjectURL(file) */}
                    </div>
                    <button 
                      onClick={() => removeFile(index)}
                      className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-0.5 hover:bg-black/70"
                    >
                      <X size={14} />
                    </button>
                    <p className="absolute bottom-0 w-full bg-black/50 text-white text-[10px] truncate px-1 text-center">
                      {file.name}
                    </p>
                  </div>
                ))}

                {files.length < 4 && (
                  <div 
                    onClick={() => fileInputRef.current.click()}
                    className="w-24 h-24 rounded-md border border-dashed border-gray-300 flex items-center justify-center cursor-pointer hover:bg-gray-50 hover:border-gray-400 transition-all"
                  >
                    <Plus size={24} className="text-gray-400" />
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      accept="image/*"
                      onChange={handleFileChange}
                    />
                  </div>
                )}
             </div>
          </div>

          {/* Submit Button */}
          <div className="pt-4">
            <button 
              disabled={!isFormValid}
              className={`px-8 py-3 rounded-md font-semibold text-sm transition-all
                ${isFormValid 
                  ? 'bg-[#FE2C55] text-white hover:bg-[#E02045] shadow-sm' 
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
            >
              Gửi
            </button>
          </div>

        </div>
      </main>
    </div>
  );
}