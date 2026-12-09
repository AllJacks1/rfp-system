"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  ChevronDown,
  Plus,
  Trash2,
  X,
  FileText,
  Calendar,
  Building2,
  Briefcase,
  CreditCard,
  Package,
  User,
  Upload,
  ArrowRight,
  Wrench,
  Hash,
  Calculator,
  Clock,
  Car,
  ArrowLeft,
  ChevronsUpDown,
  Check,
  Loader2,
} from "lucide-react";
import { useState, useMemo, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CreateServiceRequestFormProps, ServiceItem } from "@/lib/interfaces";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { cn } from "@/lib/utils";
import { SearchableCombobox } from "../inputs/SearchableCombobox";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

export default function CreateServiceRequestForm({
  types,
  companies,
  departments,
  vehicles,
  vendors,
  paymentMethods,
  units,
  module,
}: CreateServiceRequestFormProps) {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [serviceDescription, setServiceDescription] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [expectedCompletion, setExpectedCompletion] = useState("");
  const [requiredBy, setRequiredBy] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [priority, setPriority] = useState<string>("");
  const [category, setCategory] = useState<string>("");
  const [company, setCompany] = useState<string>("");
  const [department, setDepartment] = useState<string>("");
  const [plateNumber, setPlateNumber] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<string>("");

  const [items, setItems] = useState<ServiceItem[]>([]);
  const [newItem, setNewItem] = useState({
    name: "",
    description: "",
    unit: "",
    quantity: 0,
    unitPrice: 0,
  });

  const [selectedVendor, setSelectedVendor] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [isContactAutoFilled, setIsContactAutoFilled] = useState(false);
  const [selectedVendorId, setSelectedVendorId] = useState("");
  const [contactTouched, setContactTouched] = useState(false);
  const [openPopover, setOpenPopover] = useState(false);

  const selectedPlateNumber = vehicles?.find(
    (p) => p.vehicle_id === plateNumber,
  );

  const itemTotal = useMemo(() => {
    return (newItem.quantity || 0) * (newItem.unitPrice || 0);
  }, [newItem.quantity, newItem.unitPrice]);

  const grandTotal = useMemo(() => {
    return items.reduce((sum, item) => sum + item.total, 0);
  }, [items]);

  const vehicleOptions = useMemo(() => {
    return (
      vehicles?.map((v) => ({
        ...v,
        id: v.vehicle_id,
        name: v.plate_number,
        subtitle: `${v.car_type} • ${v.owners_first_name} ${v.owners_last_name}`,
      })) || []
    );
  }, [vehicles]);

  const companyOptions = useMemo(() => {
    return (
      companies?.map((c) => ({
        ...c,
        id: c.company_id,
        name: c.name,
      })) || []
    );
  }, [companies]);

  const departmentOptions = useMemo(() => {
    return (
      departments?.map((d) => ({
        ...d,
        id: d.department_id,
        name: d.name,
      })) || []
    );
  }, [departments]);

  const typeOptions = useMemo(() => {
    return (
      types?.map((t) => ({
        ...t,
        id: t.type_id,
        name: t.name,
      })) || []
    );
  }, [types]);

  const paymentMethodOptions = useMemo(() => {
    if (!paymentMethods) return [];

    return paymentMethods
      .map((p) => {
        if (typeof p !== "object" || p === null) return null;

        const payment = p as Record<string, any>;

        return {
          ...payment,
          id: payment.payment_method_id,
          name: payment.name,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [paymentMethods]);

  const unitOptions = useMemo(() => {
    return (
      units?.map((u) => ({
        ...u,
        id: u.unit_id,
        name: u.name,
      })) || []
    );
  }, [units]);

  const handleAddItem = () => {
    if (!newItem.name || !newItem.unit || newItem.quantity <= 0) {
      toast.error("Cannot add item", {
        description:
          "Please enter the item name, select a unit, and set a quantity greater than 0.",
      });
      return;
    }

    const item: ServiceItem = {
      id: Date.now(),
      name: newItem.name,
      description: newItem.description,
      unit: newItem.unit,
      quantity: newItem.quantity,
      unitPrice: newItem.unitPrice,
      total: newItem.quantity * newItem.unitPrice,
    };

    setItems([...items, item]);
    setNewItem({
      name: "",
      description: "",
      unit: "",
      quantity: 0,
      unitPrice: 0,
    });

    toast.success("Item added", {
      description: `${item.name} (${item.quantity} ${getUnitName(item.unit)}) added to your request.`,
    });
  };

  const handleRemoveItem = (id: number) => {
    const itemToRemove = items.find((item) => item.id === id);
    setItems(items.filter((item) => item.id !== id));

    if (itemToRemove) {
      toast.info("Item removed", {
        description: `${itemToRemove.name} has been removed from the list.`,
      });
    }
  };

  const handleClearForm = () => {
    setNewItem({
      name: "",
      description: "",
      unit: "",
      quantity: 0,
      unitPrice: 0,
    });
  };

  const getPriorityStyles = (p: string) => {
    switch (p) {
      case "High":
        return {
          badge:
            "text-[10px] font-medium uppercase tracking-wider border-rose-300 text-rose-700 bg-rose-50",
          dot: "bg-rose-500",
          button: "border-rose-200 text-rose-700 bg-rose-50/50",
        };
      case "Medium":
        return {
          badge:
            "text-[10px] font-medium uppercase tracking-wider border-amber-300 text-amber-700 bg-amber-50",
          dot: "bg-amber-500",
          button: "border-amber-200 text-amber-700 bg-amber-50/50",
        };
      case "Low":
        return {
          badge:
            "text-[10px] font-medium uppercase tracking-wider border-emerald-300 text-emerald-700 bg-emerald-50",
          dot: "bg-emerald-500",
          button: "border-emerald-200 text-emerald-700 bg-emerald-50/50",
        };
      default:
        return { badge: "", dot: "", button: "text-slate-500" };
    }
  };

  const formatCurrency = (amount: number) => {
    return `₱${amount.toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const getVendorByName = useCallback(
    (name: string) => {
      return vendors?.find((v) => v?.name === name) || null;
    },
    [vendors],
  );

  const handleVendorSelect = useCallback(
    (vendorName: string) => {
      if (vendorName === selectedVendor) {
        setSelectedVendor("");
        setSelectedVendorId("");
        setContactPerson("");
        setIsContactAutoFilled(false);
        return;
      }

      const vendor = getVendorByName(vendorName);
      if (!vendor) {
        console.warn("Vendor not found:", vendorName);
        return;
      }

      setSelectedVendor(vendor.name);
      setSelectedVendorId(vendor.vendor_id);

      const vendorContact = vendor?.contact_person?.trim();
      if (vendorContact && (!contactTouched || !contactPerson.trim())) {
        setContactPerson(vendorContact);
        setIsContactAutoFilled(true);
      }
    },
    [selectedVendor, getVendorByName, contactTouched, contactPerson],
  );

  const handleContactChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target?.value ?? "";
      setContactPerson(value);
      setContactTouched(true);
      setIsContactAutoFilled(false);
    },
    [],
  );

  const handleContactFocus = useCallback(
    (e: React.FocusEvent<HTMLInputElement>) => {
      if (isContactAutoFilled) {
        e.target?.select?.();
      }
    },
    [isContactAutoFilled],
  );

  const handleUnitSelect = useCallback((unitId: string) => {
    setNewItem((prev) => ({ ...prev, unit: unitId }));
  }, []);

  const getUnitName = (unitId: string) => {
    const unit = units?.find((u) => u.unit_id === unitId);
    return unit?.name || unitId;
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    setFiles((prev) => [...prev, ...selectedFiles]);

    if (selectedFiles.length > 0) {
      toast.success(
        `${selectedFiles.length} file${selectedFiles.length > 1 ? "s" : ""} selected`,
        {
          description: "Files are ready to upload with your request.",
        },
      );
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const droppedFiles = Array.from(e.dataTransfer.files);
    setFiles((prev) => [...prev, ...droppedFiles]);

    if (droppedFiles.length > 0) {
      toast.success(
        `${droppedFiles.length} file${droppedFiles.length > 1 ? "s" : ""} added`,
        {
          description: "Files dropped successfully.",
        },
      );
    }
  };

  const removeFile = (index: number) => {
    const fileToRemove = files[index];
    setFiles((prev) => prev.filter((_, i) => i !== index));

    if (fileToRemove) {
      toast.info("File removed", {
        description: `${fileToRemove.name} has been removed.`,
      });
    }
  };

  const uploadFiles = async () => {
    const supabase = createClient();
    const fileIds: string[] = [];

    for (const file of files) {
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random()
        .toString(36)
        .substring(2)}.${fileExt}`;

      const filePath = `service-requests/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("documents")
        .upload(filePath, file);

      if (uploadError) {
        console.error("Upload error:", uploadError);
        toast.error("Upload failed", {
          description: `Could not upload ${file.name}. Please check your connection and try again.`,
        });
        throw uploadError;
      }

      const twentyYears = 60 * 60 * 24 * 365 * 20;

      const { data: signedData, error: signedError } = await supabase.storage
        .from("documents")
        .createSignedUrl(filePath, twentyYears);

      if (signedError) {
        console.error("Signed URL error:", signedError);
        toast.error("File processing failed", {
          description: "Could not generate secure link for the file.",
        });
        throw signedError;
      }

      const url = signedData?.signedUrl;

      const { data: fileRecord, error: insertError } = await supabase
        .from("files")
        .insert([
          {
            type: file.type,
            url: url,
          },
        ])
        .select("file_id")
        .single();

      if (insertError) {
        console.error("Insert file error:", insertError);
        toast.error("File save failed", {
          description: "Could not save file information to the database.",
        });
        throw insertError;
      }

      fileIds.push(fileRecord.file_id);
    }

    return fileIds;
  };

  const createServiceRequest = useCallback(async () => {
    if (!title.trim()) {
      toast.error("Service title is required", {
        description:
          "Please enter a descriptive title for this service request.",
      });
      return;
    }
    if (!category) {
      toast.error("Service category is required", {
        description: "Please select a category from the dropdown.",
      });
      return;
    }
    if (!priority) {
      toast.error("Priority level is required", {
        description: "Please select High, Medium, or Low priority.",
      });
      return;
    }
    if (!company) {
      toast.error("Company is required", {
        description: "Please select the company requesting this service.",
      });
      return;
    }
    if (items.length === 0) {
      toast.error("At least one item is required", {
        description: "Please add materials or labor items to your request.",
      });
      return;
    }

    setIsSubmitting(true);
    const toastId = toast.loading("Submitting your service request...", {
      description: "This may take a moment if files are being uploaded.",
    });

    const supabase = createClient();

    const storedUser = localStorage.getItem("userCache");
    const user = storedUser ? JSON.parse(storedUser) : null;

    if (!user?.profile.user_id) {
      toast.error("Authentication required", {
        description: "Please sign in to submit a service request.",
        id: toastId,
      });
      setIsSubmitting(false);
      return;
    }

    try {
      let fileIds: string[] = [];
      if (files.length > 0) {
        toast.loading(
          `Uploading ${files.length} file${files.length > 1 ? "s" : ""}...`,
          { id: toastId },
        );
        fileIds = await uploadFiles();
      }

      const payload = {
        title,
        service_category: category,
        priority_level: priority,
        company: company,
        department: department || null,
        vehicle: plateNumber || null,
        preferred_date: preferredDate || null,
        expected_completion: expectedCompletion || null,
        required_by: requiredBy || null,
        preferred_vendor: selectedVendor || null,
        contact_person: contactPerson || null,
        payment_method: paymentMethod || null,
        description: serviceDescription || null,
        items: items,
        requested_by: user.profile.user_id,
        supporting_documents: fileIds,
      };

      toast.loading("Finalizing your request...", { id: toastId });
      const { data, error } = await supabase
        .from("service_requests")
        .insert([payload])
        .select()
        .single();

      if (error) throw error;

      toast.success("Service request submitted successfully", {
        description: `Request #${data.request_number} has been created and sent for approval.`,
        id: toastId,
        duration: 6000,
      });
      router.push(`/home/${module}/service-requests`);
    } catch (err: any) {
      console.error("Create Service Request Error:", err);
      toast.error("Failed to submit request", {
        description:
          err.message ||
          "An unexpected error occurred. Please try again or contact support.",
        id: toastId,
        duration: 6000,
      });
    } finally {
      setIsSubmitting(false);
    }
  }, [
    title,
    category,
    priority,
    company,
    department,
    plateNumber,
    preferredDate,
    expectedCompletion,
    requiredBy,
    selectedVendor,
    contactPerson,
    paymentMethod,
    serviceDescription,
    items,
    files,
  ]);

  const isSubmitDisabled = useMemo(() => {
    return (
      !title.trim() ||
      !category ||
      !priority ||
      !company ||
      items.length === 0 ||
      isSubmitting
    );
  }, [title, category, priority, company, items, isSubmitting]);

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 pb-6 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <Link href={`/home/${module}/service-requests`}>
              <Button
                variant="outline"
                size="icon"
                className="h-9 w-9 border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            {/* <div className="p-2.5 bg-white border border-slate-200 rounded-md shadow-sm">
              <Wrench className="h-5 w-5 text-slate-700" />
            </div> */}
            <div>
              <h1 className="text-2xl font-semibold text-slate-900">
                Create Service Request
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Submit a service request for materials, labor, or maintenance
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          {/* Request Information Card */}
          <Card className="border border-slate-100 shadow-sm bg-white rounded-md overflow-hidden pt-0">
            <CardHeader className="bg-slate-100 border-b border-slate-200 px-5 py-3 rounded-t-sm">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-white border border-slate-200 rounded-md">
                  <FileText className="h-3.5 w-3.5 text-slate-700" />
                </div>
                <CardTitle className="text-sm font-semibold text-slate-900 uppercase tracking-wider">
                  Request Details
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-5 space-y-5">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-slate-700 uppercase tracking-wider">
                  Service Title <span className="text-rose-500">*</span>
                </Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Office Air Conditioning Repair"
                  className="h-9 border-slate-200 text-sm focus-visible:ring-1 focus-visible:ring-slate-800 focus-visible:border-slate-800"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Briefcase className="h-3.5 w-3.5 text-slate-400" />
                    Service Category <span className="text-rose-500">*</span>
                  </Label>
                  <SearchableCombobox
                    value={category}
                    onSelect={(id) => setCategory(id)}
                    options={typeOptions}
                    placeholder="Search or select category..."
                    searchPlaceholder="Search categories..."
                    emptyMessage="No categories found."
                    valueKey="type_id"
                    displayKey="name"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <div
                      className={`w-1.5 h-1.5 rounded-full ${getPriorityStyles(priority).dot || "bg-slate-300"}`}
                    />
                    Priority Level <span className="text-rose-500">*</span>
                  </Label>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        className={`w-full justify-between h-9 border-slate-200 text-sm hover:border-slate-300 transition-colors ${priority ? getPriorityStyles(priority).button : "text-slate-500"}`}
                      >
                        {priority || "Select priority"}
                        <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      className="w-56 border-slate-200"
                      align="start"
                    >
                      {[
                        { label: "High", color: "text-rose-700" },
                        { label: "Medium", color: "text-amber-700" },
                        { label: "Low", color: "text-emerald-700" },
                      ].map((p) => (
                        <DropdownMenuItem
                          key={p.label}
                          className={`cursor-pointer text-sm ${p.color}`}
                          onClick={() => setPriority(p.label)}
                        >
                          <div className="flex items-center gap-2">
                            <div
                              className={`w-1.5 h-1.5 rounded-full ${p.color.replace("text-", "bg-")}`}
                            />
                            {p.label}
                          </div>
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5 text-slate-400" />
                    Company <span className="text-rose-500">*</span>
                  </Label>
                  <SearchableCombobox
                    value={company}
                    onSelect={(id) => setCompany(id)}
                    options={companyOptions}
                    placeholder="Search or select company..."
                    searchPlaceholder="Search companies..."
                    emptyMessage="No companies found."
                    valueKey="company_id"
                    displayKey="name"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Department
                  </Label>
                  <SearchableCombobox
                    value={department}
                    onSelect={(id) => setDepartment(id)}
                    options={departmentOptions}
                    placeholder="Search or select department..."
                    searchPlaceholder="Search departments..."
                    emptyMessage="No departments found."
                    valueKey="department_id"
                    displayKey="name"
                    optional
                    optionalLabel="No Department"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    Preferred Date
                  </Label>
                  <Input
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="h-9 border-slate-200 text-sm focus-visible:ring-1 focus-visible:ring-slate-800 focus-visible:border-slate-800"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    Expected Completion
                  </Label>
                  <Input
                    type="date"
                    value={expectedCompletion}
                    onChange={(e) => setExpectedCompletion(e.target.value)}
                    className="h-9 border-slate-200 text-sm focus-visible:ring-1 focus-visible:ring-slate-800 focus-visible:border-slate-800"
                  />
                </div>
              </div>

              <Separator className="bg-slate-200" />

              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-slate-700 uppercase tracking-wider">
                  Service Description <span className="text-rose-500">*</span>
                </Label>
                <textarea
                  value={serviceDescription}
                  onChange={(e) => setServiceDescription(e.target.value)}
                  placeholder="Describe the service needed, including scope of work, specific requirements, and any relevant details..."
                  className="w-full min-h-[100px] px-3 py-2 rounded-md border border-slate-200 bg-white text-sm placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-800 focus:border-slate-800 resize-y transition-all"
                />
              </div>

              {/* File Upload */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Upload className="h-3.5 w-3.5 text-slate-400" />
                  Supporting Documents
                  {files.length > 0 && (
                    <Badge
                      variant="outline"
                      className="ml-1 text-[10px] font-medium uppercase tracking-wider border-slate-300 text-slate-600 bg-slate-50"
                    >
                      {files.length} file{files.length !== 1 ? "s" : ""}
                    </Badge>
                  )}
                </Label>

                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={handleFileSelect}
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx"
                />

                <div
                  onClick={handleUploadClick}
                  onDrop={handleDrop}
                  onDragOver={(e) => e.preventDefault()}
                  className="border border-dashed border-slate-300 rounded-md p-6 text-center hover:border-slate-400 hover:bg-slate-50 transition-all cursor-pointer group"
                >
                  <div className="w-10 h-10 bg-slate-100 border border-slate-200 rounded-md flex items-center justify-center mx-auto mb-2 group-hover:bg-slate-200 transition-colors">
                    <Upload className="h-4 w-4 text-slate-500" />
                  </div>
                  <p className="text-sm font-medium text-slate-900 mb-0.5">
                    Drop files here or click to upload
                  </p>
                  <p className="text-xs text-slate-400">
                    PDF, images, or documents up to 10MB
                  </p>
                </div>

                {files.length > 0 && (
                  <div className="mt-2 space-y-1.5">
                    {files.map((file, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-2.5 bg-white rounded-md border border-slate-200"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <FileText className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span className="text-xs text-slate-700 truncate">
                            {file.name}
                          </span>
                          <span className="text-[10px] text-slate-400 tabular-nums">
                            ({(file.size / 1024 / 1024).toFixed(2)} MB)
                          </span>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFile(index)}
                          className="h-7 w-7 p-0 text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        >
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-5 flex justify-end gap-3" />

              {/* Asset Vehicles */}
              <div className="bg-slate-100 border-b border-slate-200 px-5 py-3 -mx-5">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-white border border-slate-200 rounded-md">
                    <Car className="h-3.5 w-3.5 text-slate-700" />
                  </div>
                  <CardTitle className="text-sm font-semibold text-slate-900 uppercase tracking-wider">
                    Asset Vehicle
                  </CardTitle>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Plate Number
                  </Label>
                  <SearchableCombobox
                    value={plateNumber}
                    onSelect={(id) => setPlateNumber(id)}
                    options={vehicleOptions}
                    placeholder="Search or select plate..."
                    searchPlaceholder="Search by plate, type, or owner..."
                    emptyMessage="No vehicles found."
                    valueKey="vehicle_id"
                    displayKey="plate_number"
                    optional
                    optionalLabel="No Vehicle"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Car Type
                  </Label>
                  <div className="h-11 px-3 rounded-md border border-slate-200 bg-gray-100 text-slate-700 text-sm flex items-center">
                    {selectedPlateNumber?.car_type || (
                      <span className="text-slate-400">
                        Select vehicle first
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Owner&apos;s First Name
                  </Label>
                  <div className="h-11 px-3 rounded-md border border-slate-200 bg-gray-100 text-slate-700 text-sm flex items-center">
                    {selectedPlateNumber?.owners_first_name || (
                      <span className="text-slate-400">
                        Select vehicle first
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Owner&apos;s Last Name
                  </Label>
                  <div className="h-11 px-3 rounded-md border border-slate-200 bg-gray-100 text-slate-700 text-sm flex items-center">
                    {selectedPlateNumber?.owners_last_name || (
                      <span className="text-slate-400">
                        Select vehicle first
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex justify-end gap-3" />

              {/* Vendor & Payment Card */}
              <div className="bg-slate-100 border-b border-slate-200 px-5 py-3 -mx-5">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-white border border-slate-200 rounded-md">
                    <User className="h-3.5 w-3.5 text-slate-700" />
                  </div>
                  <CardTitle className="text-sm font-semibold text-slate-900 uppercase tracking-wider">
                    Vendor & Payment
                  </CardTitle>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Preferred Vendor
                    <span className="text-slate-400 font-normal normal-case tracking-normal ml-1">
                      (Optional)
                    </span>
                  </Label>
                  <Popover open={openPopover} onOpenChange={setOpenPopover}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={openPopover}
                        className="w-full justify-between h-9 border-slate-200 text-sm hover:border-slate-300 hover:bg-slate-50 font-normal"
                      >
                        <span className="truncate">
                          {selectedVendor || "Search or select vendor..."}
                        </span>
                        <ChevronsUpDown className="ml-2 h-3.5 w-3.5 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent
                      className="w-[--radix-popover-trigger-width] p-0 border-slate-200"
                      align="start"
                    >
                      <Command>
                        <CommandInput placeholder="Search vendors..." />
                        <CommandList>
                          <CommandEmpty>No vendors found.</CommandEmpty>
                          <CommandGroup>
                            <CommandItem
                              value=""
                              onSelect={() => {
                                setSelectedVendor("");
                                setSelectedVendorId("");
                                setContactPerson("");
                                setIsContactAutoFilled(false);
                                setOpenPopover(false);
                              }}
                              className="cursor-pointer text-sm"
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-3.5 w-3.5 shrink-0",
                                  !selectedVendor ? "opacity-100" : "opacity-0",
                                )}
                              />
                              <span className="text-slate-500 italic">
                                None
                              </span>
                            </CommandItem>
                            {Array.isArray(vendors) &&
                              vendors.map((vendor) => {
                                if (!vendor?.vendor_id || !vendor?.name)
                                  return null;
                                const isSelected =
                                  selectedVendorId === vendor.vendor_id;

                                return (
                                  <CommandItem
                                    key={vendor.vendor_id}
                                    value={vendor.name}
                                    onSelect={() =>
                                      handleVendorSelect(vendor.name)
                                    }
                                    className="cursor-pointer text-sm"
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-3.5 w-3.5 shrink-0",
                                        isSelected
                                          ? "opacity-100"
                                          : "opacity-0",
                                      )}
                                    />
                                    <div className="flex flex-col min-w-0">
                                      <span className="truncate">
                                        {vendor.name}
                                      </span>
                                      {vendor.contact_person && (
                                        <span className="text-[10px] text-slate-400 truncate">
                                          Contact: {vendor.contact_person}
                                        </span>
                                      )}
                                    </div>
                                  </CommandItem>
                                );
                              })}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <Label
                      htmlFor="contact-person"
                      className="text-xs font-medium text-slate-700 uppercase tracking-wider"
                    >
                      Contact Person
                    </Label>
                    {isContactAutoFilled && (
                      <span className="text-[10px] font-medium uppercase tracking-wider text-slate-600 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded-md shrink-0">
                        Auto-filled
                      </span>
                    )}
                  </div>
                  <Input
                    id="contact-person"
                    value={contactPerson}
                    onChange={handleContactChange}
                    onFocus={handleContactFocus}
                    placeholder="Name or contact details"
                    autoComplete="off"
                    className={cn(
                      "h-9 border-slate-200 text-sm focus-visible:ring-1 focus-visible:ring-slate-800 focus-visible:border-slate-800",
                      isContactAutoFilled &&
                        "bg-slate-50 border-slate-300 text-slate-800",
                    )}
                  />
                  {isContactAutoFilled && (
                    <p className="text-[10px] text-slate-400">
                      Tap to edit if different
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="required-by"
                    className="text-xs font-medium text-slate-700 uppercase tracking-wider"
                  >
                    Required By
                  </Label>
                  <Input
                    id="required-by"
                    type="date"
                    value={requiredBy}
                    onChange={(e) => setRequiredBy(e.target.value)}
                    className="h-9 border-slate-200 text-sm focus-visible:ring-1 focus-visible:ring-slate-800 focus-visible:border-slate-800"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <CreditCard className="h-3.5 w-3.5 text-slate-400" />
                    Payment Method
                  </Label>
                  <SearchableCombobox
                    value={paymentMethod}
                    onSelect={(id) => setPaymentMethod(id)}
                    options={paymentMethodOptions}
                    placeholder="Search or select payment..."
                    searchPlaceholder="Search payment methods..."
                    emptyMessage="No payment methods found."
                    valueKey="payment_method_id"
                    displayKey="name"
                    optional
                    optionalLabel="No Payment Method"
                  />
                </div>
              </div>

              <div className="mt-5 flex justify-end gap-3" />

              {/* Materials & Labor Section */}
              <div className="bg-slate-100 border-b border-slate-200 px-5 py-3 -mx-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-white border border-slate-200 rounded-md">
                      <Package className="h-3.5 w-3.5 text-slate-700" />
                    </div>
                    <CardTitle className="text-sm font-semibold text-slate-900 uppercase tracking-wider">
                      Materials & Labor
                    </CardTitle>
                  </div>
                  <Badge
                    variant="outline"
                    className="text-[10px] font-medium uppercase tracking-wider border-slate-300 text-slate-600 bg-white"
                  >
                    {items.length} item{items.length !== 1 ? "s" : ""}
                  </Badge>
                </div>
              </div>

              {/* Add Item Form */}
              <div className="bg-slate-50 rounded-md p-4 border border-slate-200">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-3 mb-3">
                  <div className="space-y-1.5 lg:col-span-3">
                    <Label className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">
                      Item / Service <span className="text-rose-500">*</span>
                    </Label>
                    <Input
                      placeholder="e.g., Plumbing Service"
                      value={newItem.name}
                      onChange={(e) =>
                        setNewItem({ ...newItem, name: e.target.value })
                      }
                      className="h-9 border-slate-200 text-sm focus-visible:ring-1 focus-visible:ring-slate-800 bg-white"
                    />
                  </div>

                  <div className="space-y-1.5 lg:col-span-3">
                    <Label className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">
                      Description
                    </Label>
                    <Input
                      placeholder="Details or specifications"
                      value={newItem.description}
                      onChange={(e) =>
                        setNewItem({ ...newItem, description: e.target.value })
                      }
                      className="h-9 border-slate-200 text-sm focus-visible:ring-1 focus-visible:ring-slate-800 bg-white"
                    />
                  </div>

                  <div className="space-y-1.5 lg:col-span-2">
                    <Label className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">
                      Unit <span className="text-rose-500">*</span>
                    </Label>
                    <SearchableCombobox
                      value={newItem.unit}
                      onSelect={handleUnitSelect}
                      options={unitOptions}
                      placeholder="Select unit..."
                      searchPlaceholder="Search units..."
                      emptyMessage="No units found."
                      valueKey="unit_id"
                      displayKey="name"
                    />
                  </div>

                  <div className="space-y-1.5 lg:col-span-2">
                    <Label className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">
                      Qty <span className="text-rose-500">*</span>
                    </Label>
                    <div className="relative">
                      <Hash className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                      <Input
                        type="number"
                        min="0"
                        step="1"
                        placeholder="0"
                        value={newItem.quantity || ""}
                        onChange={(e) =>
                          setNewItem({
                            ...newItem,
                            quantity: parseFloat(e.target.value) || 0,
                          })
                        }
                        className="h-9 pl-8 border-slate-200 text-sm focus-visible:ring-1 focus-visible:ring-slate-800 bg-white"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 lg:col-span-2">
                    <Label className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">
                      Est. Unit Price
                    </Label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs font-medium">
                        ₱
                      </span>
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="0.00"
                        value={newItem.unitPrice || ""}
                        onChange={(e) =>
                          setNewItem({
                            ...newItem,
                            unitPrice: parseFloat(e.target.value) || 0,
                          })
                        }
                        className="h-9 pl-6 border-slate-200 text-sm focus-visible:ring-1 focus-visible:ring-slate-800 bg-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                  <div className="flex items-center gap-2">
                    <Calculator className="h-3.5 w-3.5 text-slate-400" />
                    <span className="text-xs text-slate-600">
                      Line Total:{" "}
                      <span className="font-semibold text-slate-900 font-mono tabular-nums">
                        {formatCurrency(itemTotal)}
                      </span>
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleClearForm}
                      className="h-8 text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
                    >
                      <X className="mr-1.5 h-3.5 w-3.5" />
                      Clear
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleAddItem}
                      disabled={
                        !newItem.name || !newItem.unit || newItem.quantity <= 0
                      }
                      className="h-8 text-xs bg-slate-900 hover:bg-slate-800 text-white shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Plus className="mr-1.5 h-3.5 w-3.5" />
                      Add Item
                    </Button>
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <div className="border border-slate-200 rounded-md overflow-hidden">
                <Table className="border-collapse">
                  <TableHeader>
                    <TableRow className="bg-slate-100 border-b border-slate-300 hover:bg-transparent">
                      <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200 w-10">
                        #
                      </TableHead>
                      <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200">
                        Item / Service
                      </TableHead>
                      <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200 hidden md:table-cell">
                        Description
                      </TableHead>
                      <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200 text-center">
                        Qty
                      </TableHead>
                      <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200 text-right">
                        Unit Price
                      </TableHead>
                      <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200 text-right">
                        Total
                      </TableHead>
                      <TableHead className="h-8 px-3 w-10"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.length === 0 ? (
                      <TableRow className="hover:bg-transparent">
                        <TableCell colSpan={7} className="h-32 text-center">
                          <div className="flex flex-col items-center gap-2 text-slate-400">
                            <div className="flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 bg-slate-50">
                              <Package className="h-4 w-4 text-slate-400" />
                            </div>
                            <p className="text-sm font-medium text-slate-600">
                              No items added
                            </p>
                            <p className="text-xs text-slate-400">
                              Add materials or labor costs above
                            </p>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      items.map((item, index) => (
                        <TableRow
                          key={item.id}
                          className={cn(
                            "group border-b border-slate-100 last:border-0 transition-colors",
                            index % 2 === 0 ? "bg-white" : "bg-slate-50/70",
                            "hover:bg-slate-100/80",
                          )}
                        >
                          <TableCell className="px-3 py-1.5 text-xs text-slate-500 font-mono tabular-nums border-r border-slate-100">
                            {index + 1}
                          </TableCell>
                          <TableCell className="px-3 py-1.5 text-xs font-medium text-slate-900 border-r border-slate-100">
                            {item.name}
                          </TableCell>
                          <TableCell className="px-3 py-1.5 text-xs text-slate-600 hidden md:table-cell max-w-xs truncate border-r border-slate-100">
                            {item.description || "—"}
                          </TableCell>
                          <TableCell className="px-3 py-1.5 text-center border-r border-slate-100">
                            <span className="text-xs font-medium text-slate-700 tabular-nums">
                              {item.quantity} {getUnitName(item.unit)}
                            </span>
                          </TableCell>
                          <TableCell className="px-3 py-1.5 text-right font-mono text-xs text-slate-600 tabular-nums border-r border-slate-100">
                            {formatCurrency(item.unitPrice)} /{" "}
                            {getUnitName(item.unit)}
                          </TableCell>
                          <TableCell className="px-3 py-1.5 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums border-r border-slate-100">
                            {formatCurrency(item.total)}
                          </TableCell>
                          <TableCell className="px-3 py-1.5">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleRemoveItem(item.id)}
                              className="h-7 w-7 text-slate-400 hover:text-rose-600 hover:bg-rose-50 opacity-0 group-hover:opacity-100 transition-all"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Totals */}
              {items.length > 0 && (
                <div className="flex flex-col items-end gap-2 pt-3 border-t border-slate-200">
                  <div className="w-full max-w-xs space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500 uppercase tracking-wider font-medium">
                        Subtotal ({items.length} items)
                      </span>
                      <span className="font-mono text-slate-900 tabular-nums">
                        {formatCurrency(grandTotal)}
                      </span>
                    </div>
                    <Separator className="bg-slate-200" />
                    <div className="flex justify-between items-center pt-1">
                      <span className="text-xs font-semibold text-slate-900 uppercase tracking-wider">
                        Total Estimated Cost
                      </span>
                      <span className="text-lg font-semibold text-slate-900 font-mono tabular-nums">
                        {formatCurrency(grandTotal)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Asset Vehicles */}
          {/* <Card className="border border-slate-100 shadow-sm bg-white rounded-md overflow-hidden pt-0">
            <CardHeader className="bg-slate-100 border-b border-slate-200 px-5 py-3 rounded-t-sm">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-white border border-slate-200 rounded-md">
                  <Car className="h-3.5 w-3.5 text-slate-700" />
                </div>
                <CardTitle className="text-sm font-semibold text-slate-900 uppercase tracking-wider">
                  Asset Vehicle
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-5">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Plate Number
                  </Label>
                  <SearchableCombobox
                    value={plateNumber}
                    onSelect={(id) => setPlateNumber(id)}
                    options={vehicleOptions}
                    placeholder="Search or select plate..."
                    searchPlaceholder="Search by plate, type, or owner..."
                    emptyMessage="No vehicles found."
                    valueKey="vehicle_id"
                    displayKey="plate_number"
                    optional
                    optionalLabel="No Vehicle"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Car Type
                  </Label>
                  <div className="h-9 px-3 rounded-md border border-slate-200 bg-slate-50 text-slate-700 text-sm flex items-center">
                    {selectedPlateNumber?.car_type || (
                      <span className="text-slate-400">
                        Select vehicle first
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Owner&apos;s First Name
                  </Label>
                  <div className="h-9 px-3 rounded-md border border-slate-200 bg-slate-50 text-slate-700 text-sm flex items-center">
                    {selectedPlateNumber?.owners_first_name || (
                      <span className="text-slate-400">
                        Select vehicle first
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Owner&apos;s Last Name
                  </Label>
                  <div className="h-9 px-3 rounded-md border border-slate-200 bg-slate-50 text-slate-700 text-sm flex items-center">
                    {selectedPlateNumber?.owners_last_name || (
                      <span className="text-slate-400">
                        Select vehicle first
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card> */}

          {/* Vendor & Payment Card */}
          {/* <Card className="border border-slate-200 shadow-sm bg-white rounded-md overflow-hidden">
            <CardHeader className="bg-slate-50 border-b border-slate-200 px-5 py-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-white border border-slate-200 rounded-md">
                  <User className="h-3.5 w-3.5 text-slate-700" />
                </div>
                <CardTitle className="text-sm font-semibold text-slate-900 uppercase tracking-wider">
                  Vendor & Payment
                </CardTitle>
              </div>
            </CardHeader>

            <CardContent className="p-5">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Preferred Vendor
                    <span className="text-slate-400 font-normal normal-case tracking-normal ml-1">
                      (Optional)
                    </span>
                  </Label>
                  <Popover open={openPopover} onOpenChange={setOpenPopover}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={openPopover}
                        className="w-full justify-between h-9 border-slate-200 text-sm hover:border-slate-300 hover:bg-slate-50 font-normal"
                      >
                        <span className="truncate">
                          {selectedVendor || "Search or select vendor..."}
                        </span>
                        <ChevronsUpDown className="ml-2 h-3.5 w-3.5 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent
                      className="w-[--radix-popover-trigger-width] p-0 border-slate-200"
                      align="start"
                    >
                      <Command>
                        <CommandInput placeholder="Search vendors..." />
                        <CommandList>
                          <CommandEmpty>No vendors found.</CommandEmpty>
                          <CommandGroup>
                            <CommandItem
                              value=""
                              onSelect={() => {
                                setSelectedVendor("");
                                setSelectedVendorId("");
                                setContactPerson("");
                                setIsContactAutoFilled(false);
                                setOpenPopover(false);
                              }}
                              className="cursor-pointer text-sm"
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-3.5 w-3.5 shrink-0",
                                  !selectedVendor ? "opacity-100" : "opacity-0",
                                )}
                              />
                              <span className="text-slate-500 italic">
                                None
                              </span>
                            </CommandItem>
                            {Array.isArray(vendors) &&
                              vendors.map((vendor) => {
                                if (!vendor?.vendor_id || !vendor?.name)
                                  return null;
                                const isSelected =
                                  selectedVendorId === vendor.vendor_id;

                                return (
                                  <CommandItem
                                    key={vendor.vendor_id}
                                    value={vendor.name}
                                    onSelect={() =>
                                      handleVendorSelect(vendor.name)
                                    }
                                    className="cursor-pointer text-sm"
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-3.5 w-3.5 shrink-0",
                                        isSelected
                                          ? "opacity-100"
                                          : "opacity-0",
                                      )}
                                    />
                                    <div className="flex flex-col min-w-0">
                                      <span className="truncate">
                                        {vendor.name}
                                      </span>
                                      {vendor.contact_person && (
                                        <span className="text-[10px] text-slate-400 truncate">
                                          Contact: {vendor.contact_person}
                                        </span>
                                      )}
                                    </div>
                                  </CommandItem>
                                );
                              })}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <Label
                      htmlFor="contact-person"
                      className="text-xs font-medium text-slate-700 uppercase tracking-wider"
                    >
                      Contact Person
                    </Label>
                    {isContactAutoFilled && (
                      <span className="text-[10px] font-medium uppercase tracking-wider text-slate-600 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded-md shrink-0">
                        Auto-filled
                      </span>
                    )}
                  </div>
                  <Input
                    id="contact-person"
                    value={contactPerson}
                    onChange={handleContactChange}
                    onFocus={handleContactFocus}
                    placeholder="Name or contact details"
                    autoComplete="off"
                    className={cn(
                      "h-9 border-slate-200 text-sm focus-visible:ring-1 focus-visible:ring-slate-800 focus-visible:border-slate-800",
                      isContactAutoFilled &&
                        "bg-slate-50 border-slate-300 text-slate-800",
                    )}
                  />
                  {isContactAutoFilled && (
                    <p className="text-[10px] text-slate-400">
                      Tap to edit if different
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="required-by"
                    className="text-xs font-medium text-slate-700 uppercase tracking-wider"
                  >
                    Required By
                  </Label>
                  <Input
                    id="required-by"
                    type="date"
                    value={requiredBy}
                    onChange={(e) => setRequiredBy(e.target.value)}
                    className="h-9 border-slate-200 text-sm focus-visible:ring-1 focus-visible:ring-slate-800 focus-visible:border-slate-800"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <CreditCard className="h-3.5 w-3.5 text-slate-400" />
                    Payment Method
                  </Label>
                  <SearchableCombobox
                    value={paymentMethod}
                    onSelect={(id) => setPaymentMethod(id)}
                    options={paymentMethodOptions}
                    placeholder="Search or select payment..."
                    searchPlaceholder="Search payment methods..."
                    emptyMessage="No payment methods found."
                    valueKey="payment_method_id"
                    displayKey="name"
                    optional
                    optionalLabel="No Payment Method"
                  />
                </div>
              </div>
            </CardContent>
          </Card> */}

          {/* Materials & Labor Section */}
          {/* <Card className="border border-slate-200 shadow-sm bg-white rounded-md overflow-hidden">
            <CardHeader className="bg-slate-50 border-b border-slate-200 px-5 py-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-white border border-slate-200 rounded-md">
                    <Package className="h-3.5 w-3.5 text-slate-700" />
                  </div>
                  <CardTitle className="text-sm font-semibold text-slate-900 uppercase tracking-wider">
                    Materials & Labor
                  </CardTitle>
                </div>
                <Badge
                  variant="outline"
                  className="text-[10px] font-medium uppercase tracking-wider border-slate-300 text-slate-600 bg-white"
                >
                  {items.length} item{items.length !== 1 ? "s" : ""}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-5 space-y-5">
              
              <div className="bg-slate-50 rounded-md p-4 border border-slate-200">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-3 mb-3">
                  <div className="space-y-1.5 lg:col-span-3">
                    <Label className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">
                      Item / Service <span className="text-rose-500">*</span>
                    </Label>
                    <Input
                      placeholder="e.g., Plumbing Service"
                      value={newItem.name}
                      onChange={(e) =>
                        setNewItem({ ...newItem, name: e.target.value })
                      }
                      className="h-9 border-slate-200 text-sm focus-visible:ring-1 focus-visible:ring-slate-800 bg-white"
                    />
                  </div>

                  <div className="space-y-1.5 lg:col-span-3">
                    <Label className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">
                      Description
                    </Label>
                    <Input
                      placeholder="Details or specifications"
                      value={newItem.description}
                      onChange={(e) =>
                        setNewItem({ ...newItem, description: e.target.value })
                      }
                      className="h-9 border-slate-200 text-sm focus-visible:ring-1 focus-visible:ring-slate-800 bg-white"
                    />
                  </div>

                  <div className="space-y-1.5 lg:col-span-2">
                    <Label className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">
                      Unit <span className="text-rose-500">*</span>
                    </Label>
                    <SearchableCombobox
                      value={newItem.unit}
                      onSelect={handleUnitSelect}
                      options={unitOptions}
                      placeholder="Select unit..."
                      searchPlaceholder="Search units..."
                      emptyMessage="No units found."
                      valueKey="unit_id"
                      displayKey="name"
                    />
                  </div>

                  <div className="space-y-1.5 lg:col-span-2">
                    <Label className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">
                      Qty <span className="text-rose-500">*</span>
                    </Label>
                    <div className="relative">
                      <Hash className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                      <Input
                        type="number"
                        min="0"
                        step="1"
                        placeholder="0"
                        value={newItem.quantity || ""}
                        onChange={(e) =>
                          setNewItem({
                            ...newItem,
                            quantity: parseFloat(e.target.value) || 0,
                          })
                        }
                        className="h-9 pl-8 border-slate-200 text-sm focus-visible:ring-1 focus-visible:ring-slate-800 bg-white"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 lg:col-span-2">
                    <Label className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">
                      Est. Unit Price
                    </Label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs font-medium">
                        ₱
                      </span>
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="0.00"
                        value={newItem.unitPrice || ""}
                        onChange={(e) =>
                          setNewItem({
                            ...newItem,
                            unitPrice: parseFloat(e.target.value) || 0,
                          })
                        }
                        className="h-9 pl-6 border-slate-200 text-sm focus-visible:ring-1 focus-visible:ring-slate-800 bg-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                  <div className="flex items-center gap-2">
                    <Calculator className="h-3.5 w-3.5 text-slate-400" />
                    <span className="text-xs text-slate-600">
                      Line Total:{" "}
                      <span className="font-semibold text-slate-900 font-mono tabular-nums">
                        {formatCurrency(itemTotal)}
                      </span>
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleClearForm}
                      className="h-8 text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
                    >
                      <X className="mr-1.5 h-3.5 w-3.5" />
                      Clear
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleAddItem}
                      disabled={
                        !newItem.name || !newItem.unit || newItem.quantity <= 0
                      }
                      className="h-8 text-xs bg-slate-900 hover:bg-slate-800 text-white shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Plus className="mr-1.5 h-3.5 w-3.5" />
                      Add Item
                    </Button>
                  </div>
                </div>
              </div>

              
              <div className="border border-slate-200 rounded-md overflow-hidden">
                <Table className="border-collapse">
                  <TableHeader>
                    <TableRow className="bg-slate-100 border-b border-slate-300 hover:bg-transparent">
                      <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200 w-10">
                        #
                      </TableHead>
                      <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200">
                        Item / Service
                      </TableHead>
                      <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200 hidden md:table-cell">
                        Description
                      </TableHead>
                      <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200 text-center">
                        Qty
                      </TableHead>
                      <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200 text-right">
                        Unit Price
                      </TableHead>
                      <TableHead className="h-8 px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider border-r border-slate-200 text-right">
                        Total
                      </TableHead>
                      <TableHead className="h-8 px-3 w-10"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.length === 0 ? (
                      <TableRow className="hover:bg-transparent">
                        <TableCell colSpan={7} className="h-32 text-center">
                          <div className="flex flex-col items-center gap-2 text-slate-400">
                            <div className="flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 bg-slate-50">
                              <Package className="h-4 w-4 text-slate-400" />
                            </div>
                            <p className="text-sm font-medium text-slate-600">
                              No items added
                            </p>
                            <p className="text-xs text-slate-400">
                              Add materials or labor costs above
                            </p>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      items.map((item, index) => (
                        <TableRow
                          key={item.id}
                          className={cn(
                            "group border-b border-slate-100 last:border-0 transition-colors",
                            index % 2 === 0 ? "bg-white" : "bg-slate-50/70",
                            "hover:bg-slate-100/80",
                          )}
                        >
                          <TableCell className="px-3 py-1.5 text-xs text-slate-500 font-mono tabular-nums border-r border-slate-100">
                            {index + 1}
                          </TableCell>
                          <TableCell className="px-3 py-1.5 text-xs font-medium text-slate-900 border-r border-slate-100">
                            {item.name}
                          </TableCell>
                          <TableCell className="px-3 py-1.5 text-xs text-slate-600 hidden md:table-cell max-w-xs truncate border-r border-slate-100">
                            {item.description || "—"}
                          </TableCell>
                          <TableCell className="px-3 py-1.5 text-center border-r border-slate-100">
                            <span className="text-xs font-medium text-slate-700 tabular-nums">
                              {item.quantity} {getUnitName(item.unit)}
                            </span>
                          </TableCell>
                          <TableCell className="px-3 py-1.5 text-right font-mono text-xs text-slate-600 tabular-nums border-r border-slate-100">
                            {formatCurrency(item.unitPrice)} /{" "}
                            {getUnitName(item.unit)}
                          </TableCell>
                          <TableCell className="px-3 py-1.5 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums border-r border-slate-100">
                            {formatCurrency(item.total)}
                          </TableCell>
                          <TableCell className="px-3 py-1.5">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleRemoveItem(item.id)}
                              className="h-7 w-7 text-slate-400 hover:text-rose-600 hover:bg-rose-50 opacity-0 group-hover:opacity-100 transition-all"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>

              
              {items.length > 0 && (
                <div className="flex flex-col items-end gap-2 pt-3 border-t border-slate-200">
                  <div className="w-full max-w-xs space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500 uppercase tracking-wider font-medium">
                        Subtotal ({items.length} items)
                      </span>
                      <span className="font-mono text-slate-900 tabular-nums">
                        {formatCurrency(grandTotal)}
                      </span>
                    </div>
                    <Separator className="bg-slate-200" />
                    <div className="flex justify-between items-center pt-1">
                      <span className="text-xs font-semibold text-slate-900 uppercase tracking-wider">
                        Total Estimated Cost
                      </span>
                      <span className="text-lg font-semibold text-slate-900 font-mono tabular-nums">
                        {formatCurrency(grandTotal)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>*/}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row justify-end items-center gap-3 mt-8 pt-6 border-t border-slate-200">
          <div className="flex gap-2 w-full sm:w-auto">
            <Link
              href={`/home/${module}/service-requests`}
              className="flex-1 sm:flex-none"
            >
              <Button
                variant="outline"
                className="w-full h-9 px-5 border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all duration-200"
              >
                Cancel
              </Button>
            </Link>
            <Button
              onClick={createServiceRequest}
              disabled={isSubmitDisabled}
              className="flex-1 sm:flex-none h-9 px-5 bg-slate-900 hover:bg-slate-800 text-white shadow-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  Submit Request
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
