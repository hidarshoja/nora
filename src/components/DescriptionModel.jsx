import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react";
import { HiXMark, HiDocumentText } from "react-icons/hi2";

export default function DescriptionModel({
  description,
  productName,
  setOpenModal,
  openModal,
}) {
  return (
    <Dialog open={openModal} onClose={setOpenModal} className="relative z-[1000]">
      <DialogBackdrop
        transition
        className="fixed inset-0 bg-black/50 transition-opacity data-[closed]:opacity-0"
      />

      <div className="fixed inset-0 z-10 overflow-y-auto p-4">
        <div className="flex min-h-full items-center justify-center">
          <DialogPanel
            transition
            className="w-full max-w-lg transform overflow-hidden rounded-2xl bg-white shadow-2xl transition-all data-[closed]:scale-95 data-[closed]:opacity-0"
          >
            <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-l from-[#3E4095] to-[#2d2f6e] px-6 py-4">
              <div className="flex items-center gap-2 text-white">
                <HiDocumentText className="size-5 text-yellow-400" />
                <DialogTitle className="font-YekanBakh-ExtraBold text-base">
                  توضیحات محصول
                </DialogTitle>
              </div>
              <button
                type="button"
                onClick={() => setOpenModal(false)}
                className="flex size-8 items-center justify-center rounded-full text-white/80 transition hover:bg-white/10"
                aria-label="بستن"
              >
                <HiXMark className="size-5" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto px-6 py-5">
              {productName && (
                <p className="font-YekanBakh-ExtraBold mb-3 text-sm text-[#3E4095]">
                  {productName}
                </p>
              )}
              <p className="whitespace-pre-line text-sm leading-7 text-slate-600">
                {description || "توضیحاتی برای این محصول ثبت نشده است."}
              </p>
            </div>

            <div className="border-t border-slate-100 px-6 py-4">
              <button
                type="button"
                onClick={() => setOpenModal(false)}
                className="w-full rounded-xl bg-[#3E4095] py-3 text-sm font-bold text-white transition hover:bg-[#2d2f6e]"
              >
                بستن
              </button>
            </div>
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  );
}
