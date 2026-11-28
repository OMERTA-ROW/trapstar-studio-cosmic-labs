import { createFileRoute } from "@tanstack/react-router";
import { DepartmentPage, departmentHead } from "@/components/department-page";
import { departments } from "@/lib/production";
const department = departments[4];
export const Route = createFileRoute("/sound-design")({
  head: () => departmentHead(department),
  component: () => <DepartmentPage department={department} />,
});
