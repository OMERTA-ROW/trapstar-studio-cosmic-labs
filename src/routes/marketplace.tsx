import { createFileRoute } from "@tanstack/react-router";
import { DepartmentPage, departmentHead } from "@/components/department-page";
import { departments } from "@/lib/production";
const department = departments[5];
export const Route = createFileRoute("/marketplace")({
  head: () => departmentHead(department),
  component: () => <DepartmentPage department={department} />,
});
