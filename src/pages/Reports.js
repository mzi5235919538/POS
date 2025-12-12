import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Package, DollarSign } from 'lucide-react';

function Reports() {
  const [salesReport, setSalesReport] = useState(null);
  const [inventoryReport, setInventoryReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    fetchReports();
  }, [dateRange]);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const [salesResult, inventoryResult] = await Promise.all([
        window.api.getSalesReport(dateRange),
        window.api.getInventoryReport(),
      ]);

      if (salesResult.success) {
        setSalesReport(salesResult.data);
      }
      if (inventoryResult.success) {
        setInventoryReport(inventoryResult.data);
      }
    } catch (error) {
      console.error('Error fetching reports:', error);
    }
    setLoading(false);
  };

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Reports & Analytics</h1>
        <p className="text-gray-600">Track sales and inventory performance</p>
      </div>

      {/* Date Range */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Start Date
            </label>
            <input
              type="date"
              value={dateRange.startDate}
              onChange={(e) =>
                setDateRange({ ...dateRange, startDate: e.target.value })
              }
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              End Date
            </label>
            <input
              type="date"
              value={dateRange.endDate}
              onChange={(e) =>
                setDateRange({ ...dateRange, endDate: e.target.value })
              }
              className="input-field"
            />
          </div>
          <button onClick={fetchReports} className="btn-primary">
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading reports...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Sales Summary */}
          {salesReport && (
            <>
              <div className="card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-900">Sales Summary</h2>
                  <DollarSign className="text-blue-600" size={24} />
                </div>

                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-600">Total Revenue</p>
                    <p className="text-3xl font-bold text-gray-900">
                      ${salesReport.summary?.total_revenue?.toFixed(2) || '0.00'}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 p-4 rounded">
                      <p className="text-sm text-gray-600">Transactions</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {salesReport.summary?.total_transactions || 0}
                      </p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded">
                      <p className="text-sm text-gray-600">Avg Transaction</p>
                      <p className="text-2xl font-bold text-gray-900">
                        ${salesReport.summary?.avg_transaction?.toFixed(2) || '0.00'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Methods */}
              <div className="card p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Payment Methods
                </h2>
                <div className="space-y-3">
                  {salesReport.paymentMethods?.map((method) => (
                    <div
                      key={method.payment_method}
                      className="flex justify-between items-center p-3 bg-gray-50 rounded"
                    >
                      <div>
                        <p className="font-medium text-gray-900 capitalize">
                          {method.payment_method}
                        </p>
                        <p className="text-sm text-gray-500">{method.count} transactions</p>
                      </div>
                      <p className="font-semibold text-gray-900">
                        ${method.total?.toFixed(2) || '0.00'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Products */}
              <div className="card p-6 md:col-span-2">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Top Products</h2>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                          Product
                        </th>
                        <th className="px-4 py-3 text-right text-sm font-semibold text-gray-900">
                          Qty Sold
                        </th>
                        <th className="px-4 py-3 text-right text-sm font-semibold text-gray-900">
                          Revenue
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {salesReport.topProducts?.map((product) => (
                        <tr key={product.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-900">
                            {product.name}
                          </td>
                          <td className="px-4 py-3 text-sm text-right text-gray-600">
                            {product.total_qty}
                          </td>
                          <td className="px-4 py-3 text-sm text-right font-semibold text-gray-900">
                            ${product.total_sales?.toFixed(2) || '0.00'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* Inventory Summary */}
          {inventoryReport && (
            <>
              <div className="card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-900">Inventory Summary</h2>
                  <Package className="text-green-600" size={24} />
                </div>

                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-600">Total Items</p>
                    <p className="text-3xl font-bold text-gray-900">
                      {inventoryReport.summary?.total_items || 0}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 p-4 rounded">
                      <p className="text-sm text-gray-600">Total Qty</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {inventoryReport.summary?.total_quantity || 0}
                      </p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded">
                      <p className="text-sm text-gray-600">Out of Stock</p>
                      <p className="text-2xl font-bold text-red-600">
                        {inventoryReport.outOfStock?.count || 0}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Low Stock Items */}
              <div className="card p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Low Stock Items</h2>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {inventoryReport.lowStockItems?.length === 0 ? (
                    <p className="text-gray-500 text-sm">No low stock items</p>
                  ) : (
                    inventoryReport.lowStockItems?.map((item) => (
                      <div
                        key={item.id}
                        className="flex justify-between items-center p-2 bg-yellow-50 rounded"
                      >
                        <div>
                          <p className="font-medium text-gray-900">{item.name}</p>
                          <p className="text-xs text-gray-500">SKU: {item.sku}</p>
                        </div>
                        <span className="badge-warning">{item.quantity} left</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default Reports;
