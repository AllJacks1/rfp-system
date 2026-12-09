"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  MoreHorizontal,
  Plus,
  Search,
  UserCog,
  UserX,
  Eye,
  KeyRound,
  Pencil,
  Mail,
  Phone,
  Calendar,
  Building,
  Briefcase,
  Building2,
  MapPin,
  User,
  Save,
  Lock,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import React, { useState, useEffect } from "react";
import {
  Branch,
  Department,
  FlattendUser,
  UserAccountDialogProps,
} from "@/lib/interfaces";
import RolePermissionsDialog from "./PermissionsDialog";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function UserAccountDialog({
  open,
  onOpenChange,
  users,
  companies,
  branches,
  departments,
  designations,
  roles,
  onCreate,
  onEdit,
}: UserAccountDialogProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [accounts, setAccounts] = useState(users);
  const [viewingAccount, setViewingAccount] = useState<FlattendUser | null>(
    null,
  );
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<FlattendUser | null>(
    null,
  );

  const [permissionsDialogOpen, setPermissionsDialogOpen] = useState(false);
  const [selectedUserForPermissions, setSelectedUserForPermissions] =
    useState<FlattendUser | null>(null);

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    middle_name: "",
    email: "",
    mobile_number: "",
    address: "",
    birthday: "",
    sex: "",
    company_id: "",
    branch_id: "",
    department_id: "",
    designation_id: "",
    role_id: "",
    password: "",
    new_password: "",
    confirm_password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [availableBranches, setAvailableBranches] = useState<Branch[]>([]);
  const [availableDepartments, setAvailableDepartments] = useState<
    Department[]
  >([]);

  useEffect(() => {
    setAccounts(users);
  }, [users]);

  const filteredAccounts = (accounts || []).filter(
    (a) =>
      a.first_name
        ?.toString()
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      a.last_name
        ?.toString()
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      a.email?.toString().toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.role_name
        ?.toString()
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      a.department_name
        ?.toString()
        .toLowerCase()
        .includes(searchQuery.toLowerCase()),
  );

  useEffect(() => {
    if (formData.company_id) {
      const companyId = parseInt(formData.company_id);
      const filteredBranches = branches.filter(
        (b) => b.company?.company_id.toString() === companyId.toString(),
      );
      setAvailableBranches(filteredBranches);
      if (
        !editingAccount ||
        editingAccount.company_id.toString() !== companyId.toString()
      ) {
        setFormData((prev) => ({ ...prev, branch_id: "", department_id: "" }));
        setAvailableDepartments([]);
      }
    } else {
      setAvailableBranches([]);
      setAvailableDepartments([]);
    }
  }, [formData.company_id, editingAccount, branches]);

  useEffect(() => {
    if (formData.branch_id) {
      const branchId = parseInt(formData.branch_id);
      const filteredDepartments = departments.filter(
        (d) => d.branch_id?.toString() === branchId.toString(),
      );
      setAvailableDepartments(filteredDepartments);
      if (
        !editingAccount ||
        editingAccount.branch_id?.toString() !== branchId.toString()
      ) {
        setFormData((prev) => ({ ...prev, department_id: "" }));
      }
    } else {
      setAvailableDepartments([]);
    }
  }, [formData.branch_id, editingAccount, departments]);

  const handleViewDetails = (account: FlattendUser) => {
    setViewingAccount(account);
    setDetailsOpen(true);
  };

  const handleOpenPermissions = (account: FlattendUser) => {
    setSelectedUserForPermissions(account);
    setPermissionsDialogOpen(true);
  };

  const handleOpenForm = (account?: FlattendUser) => {
    if (account) {
      setEditingAccount(account);
      setFormData({
        first_name: account.first_name,
        last_name: account.last_name,
        middle_name: account.middle_name || "",
        email: account.email,
        mobile_number: account.mobile_number || "",
        address: account.address || "",
        birthday: account.birthday || "",
        sex: account.sex || "",
        company_id: account.company_id.toString(),
        branch_id: account.branch_id.toString(),
        department_id: account.department_id.toString(),
        designation_id: account.designation_id.toString(),
        role_id: account.role_id.toString(),
        password: "",
        new_password: "",
        confirm_password: "",
      });
      setAvailableBranches(
        branches.filter((b) => b.company?.company_id === account.company_id),
      );
      setAvailableDepartments(
        departments.filter((d) => d.branch_id === account.branch_id),
      );
    } else {
      setEditingAccount(null);
      setFormData({
        first_name: "",
        last_name: "",
        middle_name: "",
        email: "",
        mobile_number: "",
        address: "",
        birthday: "",
        sex: "",
        company_id: "",
        branch_id: "",
        department_id: "",
        designation_id: "",
        role_id: "",
        password: "",
        new_password: "",
        confirm_password: "",
      });
      setAvailableBranches([]);
      setAvailableDepartments([]);
    }
    setFormOpen(true);
  };

  const handleCloseForm = () => {
    setFormOpen(false);
    setEditingAccount(null);
    setFormData({
      first_name: "",
      last_name: "",
      middle_name: "",
      email: "",
      mobile_number: "",
      address: "",
      birthday: "",
      sex: "",
      company_id: "",
      branch_id: "",
      department_id: "",
      designation_id: "",
      role_id: "",
      password: "",
      new_password: "",
      confirm_password: "",
    });
    setAvailableBranches([]);
    setAvailableDepartments([]);
    setShowPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (!editingAccount) {
        if (!formData.password) {
          toast.warning("Password required", {
            description: "Please enter a password to create the account.",
          });
          return;
        }

        if (onCreate) {
          await onCreate({
            email: formData.email,
            password: formData.password,
            username: formData.email,
            first_name: formData.first_name,
            middle_name: formData.middle_name,
            last_name: formData.last_name,
            mobile_number: formData.mobile_number,
            address: formData.address,
            birthday: formData.birthday,
            sex: formData.sex,
            company_id: formData.company_id,
            branch_id: formData.branch_id,
            department_id: formData.department_id,
            designation_id: formData.designation_id,
            role_id: formData.role_id,
          });

          toast.success("User created successfully", {
            description: `${formData.first_name} ${formData.last_name} (${formData.email}) has been added.`,
          });
        }

        window.location.reload();
      } else {
        if (!onEdit || !editingAccount) return;

        if (formData.new_password || formData.confirm_password) {
          if (formData.new_password !== formData.confirm_password) {
            toast.warning("Passwords do not match", {
              description:
                "New password and confirm password must be the same.",
            });
            return;
          }
        }

        await onEdit({
          user_id: editingAccount.user_id,
          email: formData.email,
          password: formData.new_password || "",
          username: formData.email,
          first_name: formData.first_name,
          middle_name: formData.middle_name,
          last_name: formData.last_name,
          mobile_number: formData.mobile_number,
          address: formData.address,
          birthday: formData.birthday,
          sex: formData.sex,
          company_id: formData.company_id,
          branch_id: formData.branch_id,
          department_id: formData.department_id,
          designation_id: formData.designation_id,
          role_id: formData.role_id,
        });

        toast.success("User updated successfully", {
          description: `${formData.first_name} ${formData.last_name}'s information has been updated.`,
        });

        window.location.reload();
      }

      handleCloseForm();
    } catch (err) {
      console.error(err);
      toast.error("Failed to save user", {
        description:
          "An error occurred while saving the user. Please try again.",
      });
    }
  };

  const handleDeactivate = (user_id: string) => {
    setAccounts((prev) => prev.filter((a) => a.user_id !== user_id));
  };

  const getFullName = (account: FlattendUser) => {
    const middle = account.middle_name ? ` ${account.middle_name}` : "";
    return `${account.first_name}${middle} ${account.last_name}`;
  };

  const getNameInitials = (account: FlattendUser) => {
    return `${account.first_name[0]}${account.last_name[0]}`.toUpperCase();
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "—";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <>
      {/* Main Accounts Dialog */}
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[900px] lg:max-w-[1000px] w-full max-h-[90vh] p-0 gap-0 flex flex-col overflow-hidden border border-slate-200 rounded-md shadow-sm">
          <DialogHeader className="px-6 py-5 border-b border-slate-200 bg-white shrink-0">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-slate-100 border border-slate-200">
                <UserCog className="h-5 w-5 text-slate-700" />
              </div>
              <div>
                <DialogTitle className="text-xl font-semibold text-slate-900 tracking-tight">
                  User Accounts
                </DialogTitle>
                <DialogDescription className="text-sm text-slate-500 mt-0.5">
                  Manage team members and their organizational assignments
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="p-6 space-y-4 overflow-y-auto flex-1 bg-gray-100 min-h-0">
            <div className="flex items-center justify-between gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <Input
                  placeholder="Search accounts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 h-8 text-xs bg-white border-slate-200 focus-visible:ring-1 focus-visible:ring-slate-800 focus-visible:border-slate-800"
                />
              </div>
              <Button
                className="h-8 bg-slate-900 hover:bg-slate-800 text-white text-xs shadow-sm transition-all duration-200"
                onClick={() => handleOpenForm()}
              >
                <Plus className="h-3.5 w-3.5 mr-1.5" />
                Create Account
              </Button>
            </div>

            <div className="border border-slate-200 rounded-md overflow-hidden bg-white">
              <div className="overflow-x-auto">
                <Table className="border-collapse">
                  <TableHeader>
                    <TableRow className="bg-slate-100 border-b border-slate-300 hover:bg-transparent">
                      <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200">
                        User
                      </TableHead>
                      <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200">
                        Role
                      </TableHead>
                      <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200">
                        Department
                      </TableHead>
                      <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider w-20 text-center">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAccounts.length === 0 ? (
                      <TableRow className="hover:bg-transparent">
                        <TableCell colSpan={4} className="h-32 text-center">
                          <div className="flex flex-col items-center gap-2 text-slate-400">
                            <div className="flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 bg-slate-50">
                              <UserCog className="h-4 w-4 text-slate-400" />
                            </div>
                            <p className="text-sm font-medium text-slate-600">
                              No accounts found
                            </p>
                            <p className="text-xs text-slate-400">
                              Try adjusting your search
                            </p>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredAccounts.map((account, idx) => (
                        <TableRow
                          key={account.user_id}
                          className={cn(
                            "border-b border-slate-100 last:border-0 transition-colors",
                            idx % 2 === 0 ? "bg-white" : "bg-slate-50/70",
                            "hover:bg-slate-100/80",
                          )}
                        >
                          <TableCell className="px-3 py-1.5 border-r border-slate-100">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="h-7 w-7 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center text-[10px] font-semibold text-slate-700 shrink-0">
                                {getNameInitials(account)}
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-medium text-slate-900 truncate">
                                  {getFullName(account)}
                                </p>
                                <p className="text-[10px] text-slate-500 truncate">
                                  {account.email || "—"}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="px-3 py-1.5 border-r border-slate-100">
                            <p className="text-xs font-medium text-slate-900">
                              {account.role_name}
                            </p>
                            <p className="text-[10px] text-slate-500">
                              {account.designation_name}
                            </p>
                          </TableCell>
                          <TableCell className="px-3 py-1.5 border-r border-slate-100">
                            <p className="text-xs font-medium text-slate-900">
                              {account.department_name}
                            </p>
                            <p className="text-[10px] text-slate-500 truncate">
                              {account.branch_location} • {account.company_name}
                            </p>
                          </TableCell>
                          <TableCell className="px-3 py-1.5 text-center">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                                >
                                  <MoreHorizontal className="h-3.5 w-3.5" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent
                                align="end"
                                className="w-48 border-slate-200 shadow-sm"
                              >
                                <DropdownMenuLabel className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                                  Actions
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  onClick={() => handleViewDetails(account)}
                                  className="text-xs text-slate-700 cursor-pointer focus:bg-slate-50 focus:text-slate-900"
                                >
                                  <Eye className="h-3.5 w-3.5 mr-2 text-slate-500" />
                                  View Details
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleOpenForm(account)}
                                  className="text-xs text-slate-700 cursor-pointer focus:bg-slate-50 focus:text-slate-900"
                                >
                                  <Pencil className="h-3.5 w-3.5 mr-2 text-slate-500" />
                                  Edit Account
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleOpenPermissions(account)}
                                  className="text-xs text-slate-700 cursor-pointer focus:bg-slate-50 focus:text-slate-900"
                                >
                                  <KeyRound className="h-3.5 w-3.5 mr-2 text-slate-500" />
                                  Page & Section Access
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  className="text-xs text-rose-700 cursor-pointer focus:bg-rose-50 focus:text-rose-800"
                                  onClick={() =>
                                    handleDeactivate(account.user_id)
                                  }
                                >
                                  <UserX className="h-3.5 w-3.5 mr-2" />
                                  Deactivate
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="sm:max-w-[640px] max-h-[85vh] p-0 gap-0 flex flex-col overflow-hidden border border-slate-200 rounded-md shadow-sm">
          {viewingAccount && (
            <>
              <DialogHeader className="px-6 py-4 border-b border-slate-200 bg-white shrink-0">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center text-sm font-semibold text-slate-700 shrink-0">
                    {getNameInitials(viewingAccount)}
                  </div>
                  <div className="min-w-0">
                    <DialogTitle className="text-lg font-semibold text-slate-900 tracking-tight truncate">
                      {getFullName(viewingAccount)}
                    </DialogTitle>
                    <DialogDescription className="text-sm text-slate-500 mt-0.5 flex items-center gap-1.5">
                      <Briefcase className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">
                        {viewingAccount.role_name}
                      </span>
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <div className="flex-1 overflow-y-auto min-h-0 bg-gray-100 p-5 space-y-5">
                {/* Org info */}
                <div>
                  <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-900">
                    Organizational Information
                  </h4>
                  <div className="rounded-md border border-slate-200 bg-white overflow-hidden">
                    <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
                      {[
                        {
                          label: "Role",
                          value: viewingAccount.role_name,
                        },
                        {
                          label: "Designation",
                          value: viewingAccount.designation_name,
                        },
                        {
                          label: "Company",
                          value: viewingAccount.company_name,
                        },
                        {
                          label: "Branch",
                          value: viewingAccount.branch_location,
                        },
                        {
                          label: "Department",
                          value: viewingAccount.department_name,
                        },
                      ].map((item) => (
                        <div key={item.label} className="px-4 py-3">
                          <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                            {item.label}
                          </p>
                          <p className="mt-0.5 text-sm font-medium text-slate-900 truncate">
                            {item.value || "—"}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Contact */}
                <div>
                  <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-900">
                    Contact Information
                  </h4>
                  <div className="rounded-md border border-slate-200 bg-white grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
                    <div className="px-4 py-3">
                      <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                        Email
                      </p>
                      <p className="mt-0.5 text-sm font-medium text-slate-900 truncate">
                        {viewingAccount.email || "—"}
                      </p>
                    </div>
                    <div className="px-4 py-3">
                      <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                        Mobile
                      </p>
                      <p className="mt-0.5 text-sm font-medium text-slate-900 truncate">
                        {viewingAccount.mobile_number || "—"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Personal */}
                <div>
                  <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-900">
                    Personal Information
                  </h4>
                  <div className="rounded-md border border-slate-200 bg-white grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
                    <div className="px-4 py-3">
                      <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                        Sex
                      </p>
                      <p className="mt-0.5 text-sm font-medium text-slate-900">
                        {viewingAccount.sex || "—"}
                      </p>
                    </div>
                    <div className="px-4 py-3">
                      <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                        Birthday
                      </p>
                      <p className="mt-0.5 text-sm font-medium text-slate-900">
                        {formatDate(viewingAccount.birthday)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Address */}
                <div>
                  <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-900">
                    Address
                  </h4>
                  <div className="rounded-md border border-slate-200 bg-white px-4 py-3">
                    <p className="text-sm font-medium text-slate-900 break-words">
                      {viewingAccount.address || "—"}
                    </p>
                  </div>
                </div>
              </div>

              <DialogFooter className="px-6 py-3 border-t border-slate-200 bg-white shrink-0 gap-2 mb-1">
                <Button
                  variant="outline"
                  onClick={() => setDetailsOpen(false)}
                  className="h-9 border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300"
                >
                  Close
                </Button>
                <Button
                  className="h-9 bg-slate-900 hover:bg-slate-800 text-white"
                  onClick={() => {
                    setDetailsOpen(false);
                    handleOpenForm(viewingAccount);
                  }}
                >
                  <Pencil className="h-3.5 w-3.5 mr-1.5" />
                  Edit Account
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Create/Edit Form Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-160 max-h-[90vh] p-0 gap-0 flex flex-col overflow-hidden border border-slate-200 rounded-md shadow-sm">
          <DialogHeader className="px-6 py-5 border-b border-slate-200 bg-white shrink-0">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-slate-100 border border-slate-200">
                {editingAccount ? (
                  <Pencil className="h-4 w-4 text-slate-700" />
                ) : (
                  <Plus className="h-4 w-4 text-slate-700" />
                )}
              </div>
              <div>
                <DialogTitle className="text-lg font-semibold text-slate-900">
                  {editingAccount ? "Edit Account" : "Create New Account"}
                </DialogTitle>
                <DialogDescription className="text-sm text-slate-500 mt-0.5">
                  {editingAccount
                    ? "Update account details and assignments"
                    : "Fill in the details to create a new team member"}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <form
            onSubmit={handleSubmit}
            className="flex-1 overflow-y-auto overflow-x-hidden min-h-0 bg-gray-100"
          >
            <div className="p-5 space-y-5">
              {/* Personal */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-1.5">
                  Personal Information
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="first_name"
                      className="text-xs font-medium text-slate-700 uppercase tracking-wider"
                    >
                      First Name <span className="text-rose-500">*</span>
                    </Label>
                    <Input
                      id="first_name"
                      placeholder="John"
                      value={formData.first_name}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          first_name: e.target.value,
                        }))
                      }
                      className="h-9 bg-white border-slate-200 text-sm focus-visible:ring-1 focus-visible:ring-slate-800 focus-visible:border-slate-800"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="middle_name"
                      className="text-xs font-medium text-slate-700 uppercase tracking-wider"
                    >
                      Middle Name
                    </Label>
                    <Input
                      id="middle_name"
                      placeholder="Michael"
                      value={formData.middle_name}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          middle_name: e.target.value,
                        }))
                      }
                      className="h-9 bg-white border-slate-200 text-sm focus-visible:ring-1 focus-visible:ring-slate-800 focus-visible:border-slate-800"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="last_name"
                      className="text-xs font-medium text-slate-700 uppercase tracking-wider"
                    >
                      Last Name <span className="text-rose-500">*</span>
                    </Label>
                    <Input
                      id="last_name"
                      placeholder="Doe"
                      value={formData.last_name}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          last_name: e.target.value,
                        }))
                      }
                      className="h-9 bg-white border-slate-200 text-sm focus-visible:ring-1 focus-visible:ring-slate-800 focus-visible:border-slate-800"
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-slate-700 uppercase tracking-wider">
                      Sex
                    </Label>
                    <Select
                      value={formData.sex}
                      onValueChange={(value) =>
                        setFormData((prev) => ({ ...prev, sex: value }))
                      }
                    >
                      <SelectTrigger className="h-9 bg-white border-slate-200 text-sm focus:ring-1 focus:ring-slate-800">
                        <SelectValue placeholder="Select sex" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="birthday"
                      className="text-xs font-medium text-slate-700 uppercase tracking-wider"
                    >
                      Birthday
                    </Label>
                    <Input
                      id="birthday"
                      type="date"
                      value={formData.birthday}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          birthday: e.target.value,
                        }))
                      }
                      className="h-9 bg-white border-slate-200 text-sm focus-visible:ring-1 focus-visible:ring-slate-800 focus-visible:border-slate-800"
                    />
                  </div>
                </div>
              </div>

              {/* Contact */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-1.5">
                  Contact Information
                </h3>
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="email"
                      className="text-xs font-medium text-slate-700 uppercase tracking-wider"
                    >
                      Email Address <span className="text-rose-500">*</span>
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="john@example.com"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
                      }
                      className="h-9 bg-white border-slate-200 text-sm focus-visible:ring-1 focus-visible:ring-slate-800 focus-visible:border-slate-800"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="mobile_number"
                      className="text-xs font-medium text-slate-700 uppercase tracking-wider"
                    >
                      Mobile Number
                    </Label>
                    <Input
                      id="mobile_number"
                      placeholder="09123456789"
                      value={formData.mobile_number}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          mobile_number: e.target.value,
                        }))
                      }
                      className="h-9 bg-white border-slate-200 text-sm focus-visible:ring-1 focus-visible:ring-slate-800 focus-visible:border-slate-800"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="address"
                      className="text-xs font-medium text-slate-700 uppercase tracking-wider"
                    >
                      Address
                    </Label>
                    <Input
                      id="address"
                      placeholder="Davao City, Philippines"
                      value={formData.address}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          address: e.target.value,
                        }))
                      }
                      className="h-9 bg-white border-slate-200 text-sm focus-visible:ring-1 focus-visible:ring-slate-800 focus-visible:border-slate-800"
                    />
                  </div>
                </div>
              </div>

              {/* Password */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-1.5">
                  {editingAccount
                    ? "Change Password (Optional)"
                    : "Set Password"}
                </h3>
                {!editingAccount ? (
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="password"
                      className="text-xs font-medium text-slate-700 uppercase tracking-wider"
                    >
                      Password <span className="text-rose-500">*</span>
                    </Label>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter password"
                        value={formData.password}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            password: e.target.value,
                          }))
                        }
                        className="h-9 pr-9 bg-white border-slate-200 text-sm focus-visible:ring-1 focus-visible:ring-slate-800 focus-visible:border-slate-800"
                        required={!editingAccount}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="new_password"
                        className="text-xs font-medium text-slate-700 uppercase tracking-wider"
                      >
                        New Password
                      </Label>
                      <div className="relative">
                        <Input
                          id="new_password"
                          type={showNewPassword ? "text" : "password"}
                          placeholder="Leave blank to keep current"
                          value={formData.new_password}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              new_password: e.target.value,
                            }))
                          }
                          className="h-9 pr-9 bg-white border-slate-200 text-sm focus-visible:ring-1 focus-visible:ring-slate-800 focus-visible:border-slate-800"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="confirm_password"
                        className="text-xs font-medium text-slate-700 uppercase tracking-wider"
                      >
                        Confirm New Password
                      </Label>
                      <div className="relative">
                        <Input
                          id="confirm_password"
                          type={showConfirmPassword ? "text" : "password"}
                          placeholder="Confirm new password"
                          value={formData.confirm_password}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              confirm_password: e.target.value,
                            }))
                          }
                          className="h-9 pr-9 bg-white border-slate-200 text-sm focus-visible:ring-1 focus-visible:ring-slate-800 focus-visible:border-slate-800"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowConfirmPassword(!showConfirmPassword)
                          }
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Organizational */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-1.5">
                  Organizational Assignment
                </h3>
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-slate-700 uppercase tracking-wider">
                      Company <span className="text-rose-500">*</span>
                    </Label>
                    <Select
                      value={formData.company_id}
                      onValueChange={(value) =>
                        setFormData((prev) => ({
                          ...prev,
                          company_id: value,
                          branch_id: "",
                          department_id: "",
                        }))
                      }
                    >
                      <SelectTrigger className="h-9 bg-white border-slate-200 text-sm focus:ring-1 focus:ring-slate-800">
                        <SelectValue placeholder="Select a company" />
                      </SelectTrigger>
                      <SelectContent>
                        {(companies || []).map((company) => (
                          <SelectItem
                            key={company.company_id}
                            value={company.company_id.toString()}
                          >
                            {company.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-slate-700 uppercase tracking-wider">
                      Branch <span className="text-rose-500">*</span>
                    </Label>
                    <Select
                      value={formData.branch_id}
                      onValueChange={(value) =>
                        setFormData((prev) => ({
                          ...prev,
                          branch_id: value,
                          department_id: "",
                        }))
                      }
                      disabled={
                        !formData.company_id || availableBranches.length === 0
                      }
                    >
                      <SelectTrigger className="h-9 bg-white border-slate-200 text-sm focus:ring-1 focus:ring-slate-800">
                        <SelectValue
                          placeholder={
                            !formData.company_id
                              ? "Select a company first"
                              : availableBranches.length === 0
                                ? "No branches available"
                                : "Select a branch"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {availableBranches.map((branch) => (
                          <SelectItem
                            key={branch.branch_id}
                            value={branch.branch_id.toString()}
                          >
                            {branch.location}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-slate-700 uppercase tracking-wider">
                      Department <span className="text-rose-500">*</span>
                    </Label>
                    <Select
                      value={formData.department_id}
                      onValueChange={(value) =>
                        setFormData((prev) => ({
                          ...prev,
                          department_id: value,
                        }))
                      }
                      disabled={
                        !formData.branch_id || availableDepartments.length === 0
                      }
                    >
                      <SelectTrigger className="h-9 bg-white border-slate-200 text-sm focus:ring-1 focus:ring-slate-800">
                        <SelectValue
                          placeholder={
                            !formData.branch_id
                              ? "Select a branch first"
                              : availableDepartments.length === 0
                                ? "No departments available"
                                : "Select a department"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {availableDepartments.map((dept) => (
                          <SelectItem
                            key={dept.department_id}
                            value={dept.department_id.toString()}
                          >
                            {dept.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-slate-700 uppercase tracking-wider">
                      Designation <span className="text-rose-500">*</span>
                    </Label>
                    <Select
                      value={formData.designation_id}
                      onValueChange={(value) =>
                        setFormData((prev) => ({
                          ...prev,
                          designation_id: value,
                        }))
                      }
                    >
                      <SelectTrigger className="h-9 bg-white border-slate-200 text-sm focus:ring-1 focus:ring-slate-800">
                        <SelectValue placeholder="Select a designation" />
                      </SelectTrigger>
                      <SelectContent>
                        {(designations || []).map((desig) => (
                          <SelectItem
                            key={desig.designation_id}
                            value={desig.designation_id.toString()}
                          >
                            {desig.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-slate-700 uppercase tracking-wider">
                      Role <span className="text-rose-500">*</span>
                    </Label>
                    <Select
                      value={formData.role_id}
                      onValueChange={(value) =>
                        setFormData((prev) => ({ ...prev, role_id: value }))
                      }
                    >
                      <SelectTrigger className="h-9 bg-white border-slate-200 text-sm focus:ring-1 focus:ring-slate-800">
                        <SelectValue placeholder="Select a role" />
                      </SelectTrigger>
                      <SelectContent>
                        {(roles || []).map((role) => (
                          <SelectItem
                            key={role.role_id}
                            value={role.role_id.toString()}
                          >
                            {role.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>

            <DialogFooter className="sticky bottom-0 px-6 py-3 border-t border-slate-200 bg-white gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleCloseForm}
                className="h-9 bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="h-9 bg-slate-900 hover:bg-slate-800 text-white"
              >
                <Save className="h-3.5 w-3.5 mr-1.5" />
                {editingAccount ? "Update Account" : "Create Account"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <RolePermissionsDialog
        open={permissionsDialogOpen}
        onOpenChange={setPermissionsDialogOpen}
        userId={selectedUserForPermissions?.user_id || ""}
        userName={
          selectedUserForPermissions
            ? getFullName(selectedUserForPermissions)
            : ""
        }
        onPermissionsChange={(permissions) => {
          console.log(
            "Permissions updated for user:",
            selectedUserForPermissions?.user_id,
            permissions,
          );
        }}
      />
    </>
  );
}
