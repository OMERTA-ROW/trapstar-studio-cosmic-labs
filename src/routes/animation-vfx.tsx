import { createFileRoute } from "@tanstack/react-router";
import { DepartmentPage, departmentHead } from "@/components/department-page";
import { departments } from "@/lib/production";
const department = departments[2];
export const Route = createFileRoute("/animation-vfx")({
  head: () => departmentHead(department),
  component: () => <DepartmentPage department={department} />,
});
