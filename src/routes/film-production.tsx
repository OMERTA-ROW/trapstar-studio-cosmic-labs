import { createFileRoute } from "@tanstack/react-router";
import { DepartmentPage, departmentHead } from "@/components/department-page";
import { departments } from "@/lib/production";
const department = departments[0];
export const Route = createFileRoute("/film-production")({
  head: () => departmentHead(department),
  component: () => <DepartmentPage department={department} />,
});
