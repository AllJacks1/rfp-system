"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  BookOpen,
  Car,
  Shapes,
  Store,
  Landmark,
  CreditCard,
  ChevronRight,
  Settings,
  Ruler,
} from "lucide-react";
import ChartOfAccountsDialog from "./ChartOfAccountsDialog";
import TypesDialog from "./TypesDialog";
import UnitsDialog from "./UnitsDialog";
import AssetVehiclesDialog from "./AssetVehiclesDialog";
import SuppliersDialog from "./SuppliersDialog";
import BanksDialog from "./BanksDialog";
import PaymentMethodsDialog from "./PaymentMethodsDialog";
import { useState } from "react";
import { FinanceCardProps, FinanceSettingsProps } from "@/lib/interfaces";

export default function FinanceSettings({
  accounts,
  types,
  units,
  vehicles,
  vendors,
  banks,
  methods,
}: FinanceSettingsProps) {
  const [chartOfAccountsOpen, setChartOfAccountsOpen] = useState(false);
  const [typesOpen, setTypesOpen] = useState(false);
  const [unitsOpen, setUnitsOpen] = useState(false);
  const [vehiclesOpen, setVehiclesOpen] = useState(false);
  const [suppliersOpen, setSuppliersOpen] = useState(false);
  const [banksOpen, setBanksOpen] = useState(false);
  const [paymentMethodsOpen, setPaymentMethodsOpen] = useState(false);

  const financeCategories: FinanceCardProps[] = [
    {
      title: "Chart of Accounts",
      description:
        "Manage account titles, categories, and financial classifications.",
      icon: BookOpen,
      count: `${accounts.length} accounts`,
      onClick: () => setChartOfAccountsOpen(true),
    },
    {
      title: "Types and Categories",
      description:
        "Manage service categories and purchase types used in transactions.",
      icon: Shapes,
      count: `${types.length} types`,
      onClick: () => setTypesOpen(true),
    },
    {
      title: "Units",
      description:
        "Manage units of measurement used for products, services, and inventory.",
      icon: Ruler,
      count: `${units.length} units`,
      onClick: () => setUnitsOpen(true),
    },
    {
      title: "Asset Vehicles",
      description:
        "Track and manage company or partner vehicles registered as assets.",
      icon: Car,
      count: `${vehicles.length} vehicles`,
      onClick: () => setVehiclesOpen(true),
    },
    {
      title: "Suppliers & Vendors",
      description:
        "Manage supplier and vendor records, including contacts and payment terms.",
      icon: Store,
      count: `${vendors.length} vendors`,
      onClick: () => setSuppliersOpen(true),
    },
    {
      title: "Banks & Institutions",
      description:
        "Configure and manage bank accounts and financial institutions.",
      icon: Landmark,
      count: `${banks.length} banks`,
      onClick: () => setBanksOpen(true),
    },
    {
      title: "Payment Methods",
      description:
        "Set up credit cards, digital wallets, and other payment methods.",
      icon: CreditCard,
      count: `${methods.length} methods`,
      onClick: () => setPaymentMethodsOpen(true),
    },
  ];

  const FinanceCard = ({ category }: { category: FinanceCardProps }) => {
    return (
      <button onClick={category.onClick} className="group text-left w-full">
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
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8 pb-6 border-b border-slate-200">
        <div className="p-2.5 bg-white border border-slate-200 rounded-md shadow-sm">
          <Settings className="h-5 w-5 text-slate-700" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Finance Settings
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Configure chart of accounts, assets, vendors, and financial data
            structures
          </p>
        </div>
      </div>

      {/* Stats */}
      {/* <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <Card className="border border-slate-200 shadow-sm bg-slate-900 text-white rounded-md">
          <CardContent className="px-4 py-3">
            <p className="text-[11px] font-medium uppercase tracking-wide mb-0.5">
              Total Accounts
            </p>
            <p className="text- xl font-semibold text-white tabular-nums leading-tight">
              {accounts.length}
            </p>
          </CardContent>
        </Card>
        <Card className="border border-slate-200 shadow-sm bg-white rounded-md hover:shadow-md hover:border-slate-300 hover:translate-y-[-1px] transition-all duration-200">
          <CardContent className="px-4 py-3">
            <p className="text-[11px] font-medium uppercase tracking-wide mb-0.5">
              Active Vendors
            </p>
            <p className="text-xl font-semibold text-slate-900 tabular-nums leading-tight">
              {vendors.length}
            </p>
          </CardContent>
        </Card>
        <Card className="border border-slate-200 shadow-sm bg-white rounded-md hover:shadow-md hover:border-slate-300 hover:translate-y-[-1px] transition-all duration-200">
          <CardContent className="px-4 py-3">
            <p className="text-[11px] font-medium uppercase tracking-wide mb-0.5">
              Partner Vehicles
            </p>
            <p className="text-xl font-semibold text-slate-900 tabular-nums leading-tight">
              {vehicles.length}
            </p>
          </CardContent>
        </Card>
        <Card className="border border-slate-200 shadow-sm bg-white rounded-md hover:shadow-md hover:border-slate-300 hover:translate-y-[-1px] transition-all duration-200">
          <CardContent className="px-4 py-3">
            <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wide mb-0.5">
              Bank Accounts
            </p>
            <p className="text-xl font-semibold text-slate-900 tabular-nums leading-tight">
              {banks.length}
            </p>
          </CardContent>
        </Card>
      </div> */}

      {/* Module Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {financeCategories.map((category) => (
          <FinanceCard key={category.title} category={category} />
        ))}
      </div>

      <ChartOfAccountsDialog
        open={chartOfAccountsOpen}
        onOpenChange={setChartOfAccountsOpen}
        accounts={accounts}
      />
      <TypesDialog open={typesOpen} onOpenChange={setTypesOpen} types={types} />
      <UnitsDialog open={unitsOpen} onOpenChange={setUnitsOpen} units={units} />
      <AssetVehiclesDialog
        open={vehiclesOpen}
        onOpenChange={setVehiclesOpen}
        vehicles={vehicles}
      />
      <SuppliersDialog
        open={suppliersOpen}
        onOpenChange={setSuppliersOpen}
        vendors={vendors}
      />
      <BanksDialog open={banksOpen} onOpenChange={setBanksOpen} banks={banks} />
      <PaymentMethodsDialog
        open={paymentMethodsOpen}
        onOpenChange={setPaymentMethodsOpen}
        paymentMethods={methods}
      />
    </div>
  );
}
