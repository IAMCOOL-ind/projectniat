import React from "react";
import { MarketPriceAdminTable } from "../components/admin/MarketPriceAdminTable.js";

export const AdminPricesPage: React.FC = () => {
  return (
    <div className="py-2">
      <MarketPriceAdminTable />
    </div>
  );
};
