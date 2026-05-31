import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import {
  HiXMark,
  HiMapPin,
  HiUser,
  HiEnvelope,
  HiPhone,
  HiHashtag,
} from "react-icons/hi2";

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#3E4095]/10 text-[#3E4095]">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 text-right">
        <p className="text-xs text-slate-400">{label}</p>
        <p className="mt-1 text-sm leading-6 text-slate-700">{value || "—"}</p>
      </div>
    </div>
  );
}

export default function AddressModal({ open, setOpen, address }) {
  const close = () => setOpen((prev) => ({ ...prev, address: false }));

  const fullAddress = [
    address?.province?.name,
    address?.city?.name,
    address?.address,
  ]
    .filter(Boolean)
    .join("، ");

  const fullName = [address?.user?.first_name, address?.user?.last_name]
    .filter(Boolean)
    .join(" ");

  return (
    <Dialog open={open} onClose={close} className="relative z-50">
      <div className="fixed inset-0 bg-slate-900/50" aria-hidden="true" />

      <div className="fixed inset-0 flex items-center justify-center p-4">
        <DialogPanel className="w-full max-w-lg rounded-2xl border border-slate-100 bg-white p-6 shadow-xl">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-[#3E4095]/10 text-[#3E4095]">
                <HiMapPin className="size-5" />
              </span>
              <DialogTitle className="font-YekanBakh-ExtraBold text-lg text-slate-800">
                مشخصات ارسال
              </DialogTitle>
            </div>
            <button
              type="button"
              onClick={close}
              className="flex size-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              aria-label="بستن"
            >
              <HiXMark className="size-5" />
            </button>
          </div>

          <div className="space-y-3">
            <InfoRow icon={HiUser} label="نام و نام خانوادگی" value={fullName} />
            <InfoRow icon={HiMapPin} label="آدرس دقیق" value={fullAddress} />
            <InfoRow
              icon={HiHashtag}
              label="کد پستی"
              value={address?.postal_code}
            />
            <InfoRow
              icon={HiPhone}
              label="شماره تلفن"
              value={address?.user?.phone}
            />
            {address?.ref_code && (
              <InfoRow
                icon={HiEnvelope}
                label="کد پیگیری"
                value={address.ref_code}
              />
            )}
          </div>

          <button
            type="button"
            onClick={close}
            className="mt-6 w-full rounded-xl bg-[#3E4095] py-2.5 text-sm font-bold text-white transition hover:bg-[#2d2f6e]"
          >
            بستن
          </button>
        </DialogPanel>
      </div>
    </Dialog>
  );
}
