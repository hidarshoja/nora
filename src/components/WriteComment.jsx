import { useState } from "react";
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react";
import { IoStar } from "react-icons/io5";
import { HiXMark } from "react-icons/hi2";
import usePost from "../hooks/usePost";
import { handleToast } from "../utils/message";
import { useAtomValue } from "jotai";
import { userProfile } from "../stores/store";

export default function WriteComment({ open, setOpen, id }) {
  const { mutateAsync, isPending } = usePost("/product-comment", [
    "product-comment",
    "product",
  ]);
  const user = useAtomValue(userProfile);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");

  const handleSubmit = async () => {
    if (!rating) {
      handleToast("error", "لطفاً امتیاز دهید");
      return;
    }
    if (!comment.trim()) {
      handleToast("error", "لطفاً نظر خود را بنویسید");
      return;
    }

    try {
      await mutateAsync({
        product_id: id,
        user_id: user?.id,
        body: comment,
        rate: rating,
      });
      handleToast("success", "نظر شما ثبت شد");
      setComment("");
      setOpen(false);
      setRating(0);
    } catch (error) {
      console.log(error);
    }
  };

  const displayRating = hoverRating || rating;

  return (
    <Dialog open={open} onClose={setOpen} className="relative z-[1000]">
      <DialogBackdrop
        transition
        className="fixed inset-0 bg-black/50 transition-opacity data-[closed]:opacity-0"
      />

      <div className="fixed inset-0 z-10 overflow-y-auto p-4">
        <div className="flex min-h-full items-center justify-center">
          <DialogPanel
            transition
            className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white shadow-2xl transition-all data-[closed]:scale-95 data-[closed]:opacity-0"
          >
            <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-l from-[#3E4095] to-[#2d2f6e] px-6 py-4">
              <DialogTitle className="font-YekanBakh-ExtraBold text-base text-white">
                ثبت نظر
              </DialogTitle>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex size-8 items-center justify-center rounded-full text-white/80 transition hover:bg-white/10"
                aria-label="بستن"
              >
                <HiXMark className="size-5" />
              </button>
            </div>

            <div className="px-6 py-5">
              <label className="mb-2 block text-sm font-medium text-slate-700">
                امتیاز شما
              </label>
              <div className="mb-5 flex gap-1">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    onMouseEnter={() => setHoverRating(value)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="transition active:scale-90"
                    aria-label={`${value} ستاره`}
                  >
                    <IoStar
                      className={`size-8 ${
                        displayRating >= value
                          ? "text-yellow-400"
                          : "text-slate-200"
                      }`}
                    />
                  </button>
                ))}
              </div>

              <label
                htmlFor="comment"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                متن نظر
              </label>
              <textarea
                id="comment"
                rows={4}
                className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#3E4095] focus:ring-2 focus:ring-[#3E4095]/20"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="تجربه خود از این محصول را بنویسید..."
              />
            </div>

            <div className="flex gap-3 border-t border-slate-100 px-6 py-4">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isPending}
                className="flex-[2] rounded-xl bg-[#3E4095] py-3 text-sm font-bold text-white transition hover:bg-[#2d2f6e] disabled:opacity-60"
              >
                {isPending ? "در حال ارسال..." : "ارسال نظر"}
              </button>
            </div>
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  );
}
