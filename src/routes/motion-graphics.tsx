import { createFileRoute } from "@tanstack/react-router";
import { DepartmentPage, departmentHead } from "@/components/department-page";
import { departments } from "@/lib/production";
const department = departments[3];
export const Route = createFileRoute("/motion-graphics")({
  head: () => departmentHead(department),
  component: () => <DepartmentPage department={department} />,
});
