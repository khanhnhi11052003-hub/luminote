import { redirect } from "next/navigation";

export default function ParentRouteBridge() {
  redirect("/workspace?role=parent");
}
