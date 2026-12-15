import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/siteMetadata";
import StaffTesting from "./StaffTesting";
export const metadata: Metadata = createPageMetadata("Staff testing", "Local browser controls for staff testing.", "/staff/", { index: false });
export default function StaffPage() { return <StaffTesting />; }
