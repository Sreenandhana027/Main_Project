import { useEffect, useMemo, useState } from "react";
import { getProductsAPI, addProductAPI, updateProductAPI, deleteProductAPI } from "../../../services/AllAPI";
import { Plus, Edit, Trash, PackageSearch, Image as ImageIcon, X, ShoppingBag, User, Users, Gem, Footprints, BriefcaseBusiness, FolderOpen, Package } from "lucide-react";
import ModernDropdown from "../../../components/ModernDropdown";
import Pagination from "../../../components/Pagination";
import ConfirmDialog from "../../../components/ConfirmDialog";
import AdminPageHeader from "../components/AdminPageHeader";
import toast from "react-hot-toast";

const PRODUCTS_PER_PAGE = 5;

const CATEGORY_OPTIONS = [
  { value: "men", label: "Men" },
  { value: "women", label: "Women" },
  { value: "accessories", label: "Accessories" },
  { value: "shoes", label: "Shoes" },
  { value: "bags", label: "Bags" },
  { value: "files", label: "Files" },
];

export default function ManageProducts() {
  const [products, setProducts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [activeCategory, setActiveCategory] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [editConfirmProduct, setEditConfirmProduct] = useState(null);

  const [form, setForm] = useState({
    name: "", price: "", image: "", category: "",
    description: "", discount: "", offers: ""
  });

  const loadProducts = async () => {
    try {
      const res = await getProductsAPI();
      if (res.status === 200) setProducts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { loadProducts(); }, []);

  // Group products by category
  const grouped = products.reduce((acc, p) => {
    const cat = p.category || "uncategorized";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].unshift(p);
    return acc;
  }, {});

  const categoryLabels = {
    all: <span className="flex items-center gap-1"><ShoppingBag size={14} /> All</span>,
    men: <span className="flex items-center gap-1"><User size={14} /> Men</span>,
    women: <span className="flex items-center gap-1"><Users size={14} /> Women</span>,
    accessories: <span className="flex items-center gap-1"><Gem size={14} /> Accessories</span>,
    shoes: <span className="flex items-center gap-1"><Footprints size={14} /> Shoes</span>,
    bags: <span className="flex items-center gap-1"><BriefcaseBusiness size={14} /> Bags</span>,
    files: <span className="flex items-center gap-1"><FolderOpen size={14} /> Files</span>,
    uncategorized: <span className="flex items-center gap-1"><Package size={14} /> Uncategorized</span>,
  };

  const categoryColors = {
    men: "border-blue-600 text-blue-400 bg-blue-900/20",
    women: "border-pink-600 text-pink-400 bg-pink-900/20",
    accessories: "border-yellow-600 text-yellow-400 bg-yellow-900/20",
    shoes: "border-green-600 text-green-400 bg-green-900/20",
    bags: "border-purple-600 text-purple-400 bg-purple-900/20",
    files: "border-gray-500 text-gray-400 bg-gray-900/20",
    uncategorized: "border-zinc-600 text-zinc-400 bg-zinc-800/20",
    all: "border-white text-white bg-white/10"
  };

  // Filtered products based on active tab
  const filteredProducts =
    activeCategory === "all"
      ? products
      : grouped[activeCategory] || [];

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * PRODUCTS_PER_PAGE;
    return filteredProducts.slice(start, start + PRODUCTS_PER_PAGE);
  }, [filteredProducts, safePage]);

  const allCategories = ["all", ...Object.keys(grouped)];

  const handleOpenModal = (product = null) => {
    if (product) {
      setIsEditing(true);
      setCurrentId(product._id);
      setForm({
        name: product.name || "", price: product.price || "",
        image: product.image || "", category: product.category || "",
        description: product.description || "", discount: product.discount || "",
        offers: product.offers || ""
      });
    } else {
      setIsEditing(false);
      setCurrentId(null);
      setForm({ name: "", price: "", image: "", category: "", description: "", discount: "", offers: "" });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => setIsModalOpen(false);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.category) {
      toast.error("Name, Price, and Category are required");
      return;
    }
    try {
      const payload = { ...form, price: Number(form.price), discount: Number(form.discount) || 0 };
      if (isEditing) {
        const res = await updateProductAPI(currentId, payload);
        if (!res?.data?.message) toast.success("Product updated successfully!");
      } else {
        const res = await addProductAPI(payload);
        if (!res?.data?.message) toast.success("Product added successfully!");
      }
      handleCloseModal();
      loadProducts();
    } catch (err) {
      if (!err?.response) return;
      if (!err?.response?.data?.message) toast.error("Failed to save product.");
    }
  };

  const confirmDelete = async () => {
    const id = deleteTargetId;
    setDeleteTargetId(null);
    if (!id) return;
    try {
      const res = await deleteProductAPI(id);
      if (!res?.data?.message) toast.success("Product deleted successfully!");
      loadProducts();
    } catch (err) {
      if (!err?.response) return;
      if (!err?.response?.data?.message) toast.error("Failed to delete product.");
    }
  };

  return (
    <div className="min-h-screen bg-[#0f0f11] text-[#e8e8e8] px-6 md:px-10 py-8 font-sans">
      <AdminPageHeader
        eyebrow="SHOPPING INVENTORY"
        title="Manage Products"
        subtitle={`${filteredProducts.length} product${filteredProducts.length !== 1 ? "s" : ""} in ${activeCategory}`}
        actions={
          <button
            type="button"
            onClick={() => handleOpenModal()}
            className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white border border-violet-500/40 px-4 py-2 rounded-lg text-sm font-semibold transition"
          >
            <Plus size={16} /> Add Product
          </button>
        }
      />

      {/* CATEGORY TABS */}
      <div className="mb-6 flex flex-wrap gap-2">
        {allCategories.map((cat) => {
          const count = cat === "all" ? products.length : (grouped[cat]?.length || 0);
          const isActive = activeCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => {
                setActiveCategory(cat);
                setCurrentPage(1);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-xs font-semibold transition-all duration-150
                ${isActive
                  ? categoryColors[cat] || "border-white text-white bg-white/10"
                  : "border-white/10 text-zinc-400 bg-[#131316] hover:border-white/25 hover:text-zinc-200"
                }`}
            >
              {categoryLabels[cat] || cat}
              <span className={`text-xs px-1.5 py-0.5 rounded-md font-mono ${isActive ? "bg-white/20" : "bg-white/5 text-zinc-400"}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* PRODUCT TABLE */}
      <div>
        {filteredProducts.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#131316] py-20 text-center text-zinc-500">
            <PackageSearch size={42} className="mx-auto mb-4 opacity-25" />
            <p className="text-base font-medium text-zinc-300">No products found in this category.</p>
          </div>
        ) : (
          <div className="rounded-xl border border-white/10 bg-[#131316] overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="bg-[#1a1a1f] border-b border-white/10 text-zinc-400 uppercase text-[11px] font-semibold tracking-widest">
                  <th className="px-5 py-3.5 text-left w-14">#</th>
                  <th className="px-5 py-3.5 text-left">Product</th>
                  <th className="px-5 py-3.5 text-left">Category</th>
                  <th className="px-5 py-3.5 text-left">Price</th>
                  <th className="px-5 py-3.5 text-left">Offers / Discount</th>
                  <th className="px-5 py-3.5 text-right w-28">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {paginatedProducts.map((p, index) => (
                  <tr key={p._id} className="hover:bg-white/[0.03] transition-colors">
                    <td className="px-5 py-4 text-zinc-500 font-mono text-xs">
                      {(safePage - 1) * PRODUCTS_PER_PAGE + index + 1}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-lg bg-[#1a1a1f] border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                          {p.image ? (
                            <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                          ) : (
                            <ImageIcon size={18} className="text-zinc-500" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-white truncate max-w-[220px]">{p.name}</p>
                          {p.description && (
                            <p className="text-xs text-zinc-500 truncate max-w-[260px] mt-0.5">{p.description}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-md border font-medium ${categoryColors[p.category] || "border-zinc-700 text-zinc-300 bg-white/5"}`}>
                        {categoryLabels[p.category] || p.category}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-semibold text-white whitespace-nowrap">
                      ₹{p.price}
                    </td>
                    <td className="px-5 py-4 text-xs">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {p.discount > 0 && (
                          <span className="px-2 py-0.5 rounded bg-red-500/15 text-red-400 border border-red-500/20 font-semibold">
                            {p.discount}% OFF
                          </span>
                        )}
                        {p.offers && (
                          <span className="text-emerald-400 truncate max-w-[160px]">{p.offers}</span>
                        )}
                        {!p.discount && !p.offers && <span className="text-zinc-500">—</span>}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setEditConfirmProduct(p)}
                          className="p-1.5 text-zinc-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-md transition"
                          title="Edit"
                        >
                          <Edit size={13} />
                        </button>
                        <button
                          onClick={() => setDeleteTargetId(p._id)}
                          className="p-1.5 text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-md transition"
                          title="Delete"
                        >
                          <Trash size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {filteredProducts.length > 0 && (
          <Pagination
            currentPage={safePage}
            totalItems={filteredProducts.length}
            itemsPerPage={PRODUCTS_PER_PAGE}
            onPageChange={setCurrentPage}
          />
        )}
      </div>

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 w-full max-w-2xl rounded-xl border border-zinc-800 overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-6 border-b border-zinc-800">
              <h2 className="text-xl font-semibold">
                {isEditing ? "Edit Product" : "Add New Product"}
              </h2>
              <button onClick={handleCloseModal} className="text-zinc-400 hover:text-white transition">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-4 flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1 uppercase tracking-wider">Product Name *</label>
                  <input
                    type="text" required value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full bg-black border border-zinc-700 rounded-md p-3 text-sm focus:border-white outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1 uppercase tracking-wider">Category *</label>
                  <ModernDropdown
                    options={CATEGORY_OPTIONS}
                    value={form.category}
                    onChange={(val) => setForm({ ...form, category: val })}
                    placeholder="Select Category"
                    required
                    variant="dark"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1 uppercase tracking-wider">Price (₹) *</label>
                  <input
                    type="number" required min="0" value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full bg-black border border-zinc-700 rounded-md p-3 text-sm focus:border-white outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1 uppercase tracking-wider">Discount (%)</label>
                  <input
                    type="number" min="0" max="100" value={form.discount}
                    onChange={(e) => setForm({ ...form, discount: e.target.value })}
                    className="w-full bg-black border border-zinc-700 rounded-md p-3 text-sm focus:border-white outline-none transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1 uppercase tracking-wider">Image URL</label>
                <input
                  type="text" value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  placeholder="https://images.pexels.com/..."
                  className="w-full bg-black border border-zinc-700 rounded-md p-3 text-sm focus:border-white outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1 uppercase tracking-wider">Special Offers Text</label>
                <input
                  type="text" value={form.offers}
                  onChange={(e) => setForm({ ...form, offers: e.target.value })}
                  placeholder="e.g. Buy 1 Get 1 Free"
                  className="w-full bg-black border border-zinc-700 rounded-md p-3 text-sm focus:border-white outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1 uppercase tracking-wider">Description</label>
                <textarea
                  rows="3" value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full bg-black border border-zinc-700 rounded-md p-3 text-sm focus:border-white outline-none transition resize-none"
                />
              </div>
            </form>

            <div className="p-6 border-t border-zinc-800 flex justify-end gap-3">
              <button
                type="button" onClick={handleCloseModal}
                className="px-6 py-2 rounded-md font-medium text-white hover:bg-zinc-800 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-6 py-2 rounded-md font-semibold bg-violet-600 hover:bg-violet-500 text-white border border-violet-500/40 transition"
              >
                {isEditing ? "Update Product" : "Save Product"}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTargetId)}
        variant="dark"
        tone="danger"
        icon="trash"
        title="Delete product?"
        message="Are you sure you want to remove this product from inventory?"
        confirmText="Yes, Delete"
        onCancel={() => setDeleteTargetId(null)}
        onConfirm={confirmDelete}
      />

      <ConfirmDialog
        open={Boolean(editConfirmProduct)}
        variant="dark"
        tone="primary"
        icon="edit"
        title="Edit product details?"
        message={`Do you want to edit "${editConfirmProduct?.name || "this product"}"?`}
        confirmText="Yes, Edit"
        onCancel={() => setEditConfirmProduct(null)}
        onConfirm={() => {
          const target = editConfirmProduct;
          setEditConfirmProduct(null);
          if (target) handleOpenModal(target);
        }}
      />
    </div>
  );
}