"use client";

import {
  Card,
  CardContent,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  User,
  Building2,
  MapPin,
  Users,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import UserAccountDialog from "./UserAccountDialog";
import CompanySettingsDialog from "./CompanySettingsDialog";
import BranchSettingsDialog from "./BranchSettingsDialog";
import DepartmentSettingsDialog from "./DepartmentSettingsDialog";
import RolesSettingsDialog from "./RolesSettingDialog";
import { SettingsPageProps } from "@/lib/interfaces";

interface SettingsCardProps {
  title: string;
  description: string;
  icon: React.ElementType;
  href?: string;
  count?: string;
  onClick?: () => void;
}

const Settings = ({
  users,
  companies,
  branches,
  department,
  roles,
  designations,
  onCreate,
  onEdit,
}: SettingsPageProps) => {
  const [accountDialogOpen, setAccountDialogOpen] = useState(false);
  const [companyDialogOpen, setCompanyDialogOpen] = useState(false);
  const [branchDialogOpen, setBranchDialogOpen] = useState(false);
  const [departmentDialogOpen, setDepartmentDialogOpen] = useState(false);
  const [rolesDialogOpen, setRolesDialogOpen] = useState(false);

  const settingsCategories: SettingsCardProps[] = [
    {
      title: "User Account Settings",
      description: "Manage user accounts, access, and profiles",
      icon: User,
      count: users?.length != null ? String(users.length) : undefined,
      onClick: () => setAccountDialogOpen(true),
    },
    {
      title: "Company Settings",
      description: "Configure company information and details",
      icon: Building2,
      count: companies?.length != null ? String(companies.length) : undefined,
      onClick: () => setCompanyDialogOpen(true),
    },
    {
      title: "Branch Settings",
      description: "Manage office locations and branches",
      icon: MapPin,
      count: branches?.length != null ? String(branches.length) : undefined,
      onClick: () => setBranchDialogOpen(true),
    },
    {
      title: "Department Settings",
      description: "Organize departments and structure",
      icon: Users,
      count: department?.length != null ? String(department.length) : undefined,
      onClick: () => setDepartmentDialogOpen(true),
    },
    {
      title: "Roles Settings",
      description: "Define employee roles and permissions",
      icon: ShieldCheck,
      count: roles?.length != null ? String(roles.length) : undefined,
      onClick: () => setRolesDialogOpen(true),
    },
  ];

  const SettingsCard = ({ category }: { category: SettingsCardProps }) => {
    const content = (
      <Card className="h-full border border-slate-200 shadow-sm bg-white rounded-md hover:shadow-md hover:border-slate-300 hover:translate-y-[-1px] transition-all duration-200 cursor-pointer">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-md bg-slate-100 border border-slate-200 shrink-0">
              <category.icon className="h-4 w-4 text-slate-700" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2 mb-1">
                <CardTitle className="text-sm font-semibold text-slate-900 group-hover:text-slate-700 transition-colors duration-200 truncate">
                  {category.title}
                </CardTitle>
                <div className="flex items-center gap-1.5 shrink-0">
                  {category.count && (
                    <span className="text-[10px] font-medium uppercase tracking-wider px-1.5 py-0.5 border border-slate-200 text-slate-600 rounded-md bg-slate-50">
                      {category.count}
                    </span>
                  )}
                  <ChevronRight className="h-3.5 w-3.5 text-slate-300 group-hover:text-slate-500 transition-colors duration-200" />
                </div>
              </div>
              <CardDescription className="text-xs text-slate-500 leading-snug line-clamp-2">
                {category.description}
              </CardDescription>
            </div>
          </div>
        </CardContent>
      </Card>
    );

    if (category.onClick) {
      return (
        <button onClick={category.onClick} className="group text-left w-full">
          {content}
        </button>
      );
    }

    return (
      <Link href={category.href!} className="group">
        {content}
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6">
      {/* Optional summary counts */}
      {/* <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
        <Card className="border border-slate-200 shadow-sm bg-white rounded-md">
          <CardContent className="p-3">
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500 mb-0.5">
              Users
            </p>
            <p className="text-xl font-semibold text-slate-900 tabular-nums">
              {users?.length ?? 0}
            </p>
          </CardContent>
        </Card>
        <Card className="border border-slate-200 shadow-sm bg-white rounded-md">
          <CardContent className="p-3">
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500 mb-0.5">
              Companies
            </p>
            <p className="text-xl font-semibold text-slate-900 tabular-nums">
              {companies?.length ?? 0}
            </p>
          </CardContent>
        </Card>
        <Card className="border border-slate-200 shadow-sm bg-white rounded-md">
          <CardContent className="p-3">
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500 mb-0.5">
              Branches
            </p>
            <p className="text-xl font-semibold text-slate-900 tabular-nums">
              {branches?.length ?? 0}
            </p>
          </CardContent>
        </Card>
        <Card className="border border-slate-200 shadow-sm bg-white rounded-md">
          <CardContent className="p-3">
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500 mb-0.5">
              Departments
            </p>
            <p className="text-xl font-semibold text-slate-900 tabular-nums">
              {department?.length ?? 0}
            </p>
          </CardContent>
        </Card>
        <Card className="border border-slate-200 shadow-sm bg-white rounded-md">
          <CardContent className="p-3">
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500 mb-0.5">
              Roles
            </p>
            <p className="text-xl font-semibold text-slate-900 tabular-nums">
              {roles?.length ?? 0}
            </p>
          </CardContent>
        </Card>
      </div> */}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {settingsCategories.map((category) => (
          <SettingsCard key={category.title} category={category} />
        ))}
      </div>

      <UserAccountDialog
        users={users}
        companies={companies}
        branches={branches}
        departments={department}
        designations={designations}
        roles={roles}
        open={accountDialogOpen}
        onOpenChange={setAccountDialogOpen}
        onCreate={onCreate}
        onEdit={onEdit}
      />
      <CompanySettingsDialog
        companies={companies}
        open={companyDialogOpen}
        onOpenChange={setCompanyDialogOpen}
      />
      <BranchSettingsDialog
        companies={companies}
        branches={branches}
        open={branchDialogOpen}
        onOpenChange={setBranchDialogOpen}
      />
      <DepartmentSettingsDialog
        departments={department}
        branches={branches}
        open={departmentDialogOpen}
        onOpenChange={setDepartmentDialogOpen}
      />
      <RolesSettingsDialog
        roles={roles}
        open={rolesDialogOpen}
        onOpenChange={setRolesDialogOpen}
      />
    </div>
  );
};

export default Settings;
