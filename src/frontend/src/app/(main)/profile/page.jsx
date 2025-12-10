import { redirect } from "next/navigation";

const DEFAULT_PROFILE_ID = "concudautrencanhcay"; // sau này lấy từ session hoặc API user me

export default function ProfileRedirect() {
  redirect(`/profile/${DEFAULT_PROFILE_ID}`);
}
