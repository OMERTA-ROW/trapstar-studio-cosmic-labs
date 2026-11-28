import { createFileRoute } from "@tanstack/react-router";
import { DepartmentPage, departmentHead } from "@/components/department-page";
import { departments } from "@/lib/production";
const department = departments[1];
export const Route = createFileRoute("/game-development")({
  head: () => departmentHead(department),
  component: () => <DepartmentPage department={department} />,
});
