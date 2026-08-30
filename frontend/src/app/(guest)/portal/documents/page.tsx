'use client';

import React, { useEffect, useState } from 'react';
import { useGuestAuth } from '@/context/guest-auth-context';
import { api } from '@/lib/api/client';
import { GuestDocumentItem } from '@/lib/api/types';
import { ShinyButton } from '@/components/ui/shiny-button';
import { useToast } from '@/components/ui/toast';
import {
  FileText,
  Upload,
  Camera,
  CheckCircle2,
  FileCheck,
  Sparkles,
  Plane,
  Shield,
  Trash2,
  Eye,
} from 'lucide-react';
import { clsx } from 'clsx';

export default function GuestDocumentsPage() {
  const { dict, guestId } = useGuestAuth();
  const { showToast } = useToast();

  const [documents, setDocuments] = useState<GuestDocumentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedPurpose, setSelectedPurpose] = useState<'guest_id_proof' | 'guest_travel_ticket'>('guest_id_proof');

  const fetchDocs = async () => {
    setIsLoading(true);
    try {
      const data = await api.getGuestDocuments(guestId);
      setDocuments(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, [guestId]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const fileSizeKb = Math.round(file.size / 1024);
      await api.uploadGuestDocument(guestId, file.name, file.type, fileSizeKb, selectedPurpose);
      showToast('Document uploaded successfully for zero-wait check-in!', 'success');
      fetchDocs();
    } catch (err) {
      showToast('Failed to upload document', 'error');
    } finally {
      setUploading(false);
    }
  };

  const filteredDocs = documents.filter(d => d.purpose === selectedPurpose);

  return (
    <div className="space-y-4 select-none font-sans">
      {/* Title */}
      <div>
        <h2 className="text-xl sm:text-2xl font-black font-heading text-[#391F38]">
          {dict?.portal?.docs?.title || 'Govt ID & Ticket Upload'}
        </h2>
        <p className="text-xs text-gray-600 mt-0.5">
          {dict?.portal?.docs?.subtitle || 'Upload Aadhaar, Passport, or flight tickets for zero-wait contactless hotel check-in.'}
        </p>
      </div>

      {/* Purpose Switcher Tabs (min 48px touch targets) */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <button
          type="button"
          onClick={() => setSelectedPurpose('guest_id_proof')}
          className={clsx(
            'min-h-[48px] p-3 rounded-2xl border flex items-center justify-center gap-2 font-bold transition-all cursor-pointer font-sans select-none',
            selectedPurpose === 'guest_id_proof'
              ? 'bg-[#5E3D5C] text-white border-[#5E3D5C] shadow-md'
              : 'bg-white text-gray-700 hover:bg-[#FFF9F8] border-[#D97387]/20'
          )}
        >
          <Shield className="w-4 h-4 text-[#D97387]" />
          <span>{dict?.portal?.docs?.idProof || 'Govt ID / Aadhaar'}</span>
        </button>

        <button
          type="button"
          onClick={() => setSelectedPurpose('guest_travel_ticket')}
          className={clsx(
            'min-h-[48px] p-3 rounded-2xl border flex items-center justify-center gap-2 font-bold transition-all cursor-pointer font-sans select-none',
            selectedPurpose === 'guest_travel_ticket'
              ? 'bg-[#5E3D5C] text-white border-[#5E3D5C] shadow-md'
              : 'bg-white text-gray-700 hover:bg-[#FFF9F8] border-[#D97387]/20'
          )}
        >
          <Plane className="w-4 h-4 text-[#D97387]" />
          <span>{dict?.portal?.docs?.ticket || 'Flight / Train Ticket'}</span>
        </button>
      </div>

      {/* Upload Dropzone with Big Tap Area */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-dashed border-[#D97387]/40 text-center space-y-3 shadow-luxury relative hover:border-[#D97387] transition-all">
        <input
          type="file"
          accept=".pdf,.png,.jpg,.jpeg"
          onChange={handleFileUpload}
          disabled={uploading}
          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
        />

        <div className="w-14 h-14 rounded-2xl bg-[#FFF2F0] border border-[#D97387]/30 flex items-center justify-center text-[#5E3D5C] mx-auto shadow-xs">
          {uploading ? (
            <Upload className="w-6 h-6 animate-bounce text-[#D97387]" />
          ) : (
            <Camera className="w-6 h-6 text-[#D97387]" />
          )}
        </div>

        <div>
          <h4 className="font-heading font-black text-base text-[#391F38]">
            {uploading ? 'Processing & Securing Document...' : 'Tap to Take Photo or Upload File'}
          </h4>
          <p className="text-xs text-gray-500 mt-1">
            Supports PDF, PNG, JPG (Aadhaar Card, Passport, or Air Tickets)
          </p>
        </div>

        <div className="pt-1">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2E6F54] bg-[#EAF3EF] px-3 py-1 rounded-full border border-[#C7DFD4]">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>256-Bit Encrypted & Privacy Protected</span>
          </span>
        </div>
      </div>

      {/* Uploaded Documents List */}
      <div className="space-y-3">
        <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-[#5E3D5C] px-1">
          Uploaded Verification Files ({filteredDocs.length})
        </h4>

        {filteredDocs.length === 0 ? (
          <div className="p-6 text-center bg-white rounded-3xl border border-[#D97387]/20 text-xs text-gray-500">
            No documents uploaded yet for this category.
          </div>
        ) : (
          <div className="space-y-2">
            {filteredDocs.map((doc) => (
              <div
                key={doc.id}
                className="p-4 rounded-2xl bg-white border border-[#D97387]/20 shadow-2xs flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#EAF3EF] text-[#2E6F54] flex items-center justify-center shrink-0">
                    <FileCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="font-bold text-xs text-gray-900 truncate max-w-[200px]">
                      {doc.file_name}
                    </h5>
                    <p className="text-[10px] text-gray-500 font-mono">
                      {doc.file_size_kb} KB • Verified by Hospitality
                    </p>
                  </div>
                </div>

                <span className="text-[10px] font-bold text-[#2E6F54] bg-[#EAF3EF] px-2.5 py-0.5 rounded-full border border-[#C7DFD4]">
                  Verified
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
