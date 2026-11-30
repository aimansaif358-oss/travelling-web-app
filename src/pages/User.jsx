import React, { useState, useEffect } from "react";
import AdminHeader from "../components/AdminHeader";
import { CiSearch } from "react-icons/ci";
import { RiDeleteBinLine } from "react-icons/ri";
import { FiEdit2, FiEye } from "react-icons/fi";
import { supabase } from "../supabase";

function User() {
  const [usersData, setUsersData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [showAddUser, setShowAddUser] = useState(false);
  const [showView, setShowView] = useState(false);
  const [showEdit, setShowEdit] = useState(false);

  const [selectedUser, setSelectedUser] = useState(null);
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    full_name: "",
    email: "",
    password: "",
    role: "user",
  };

  const [newUser, setNewUser] = useState(emptyForm);

  // Fetch Users
  const fetchUsers = async () => {
    setLoading(true);

    const { data, error } = await supabase.functions.invoke(
      "getUsers",
      { method: "GET" }
    );

    if (error) {
      console.error("Fetch Users Error:", error);
      alert(error.message);
      setLoading(false);
      return;
    }

    setUsersData(data?.users || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Input Change
  const handleChange = (e) => {
    const { name, value } = e.target;

    setNewUser((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Add User
  const createUser = async () => {
    if (
      !newUser.full_name.trim() ||
      !newUser.email.trim() ||
      !newUser.password.trim()
    ) {
      alert("Please fill all fields");
      return;
    }

    if (newUser.password.length < 6) {
      alert("Password must contain at least 6 characters");
      return;
    }

    setSaving(true);

    try {
      const { data, error } = await supabase.functions.invoke(
        "create_user",
        {
          body: {
            fullName: newUser.full_name,
            email: newUser.email,
            password: newUser.password,
            role: newUser.role,
          },
        }
      );

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      alert("User created successfully!");

      setShowAddUser(false);
      setNewUser(emptyForm);

      await fetchUsers();
    } catch (error) {
      console.error("Create User Error:", error);
      alert(error.message || "Unable to create user");
    } finally {
      setSaving(false);
    }
  };

  // View User
  const viewUser = (user) => {
    setSelectedUser(user);
    setShowView(true);
  };

  // Open Edit Modal
  const editUser = (user) => {
    setSelectedUser(user);

    setNewUser({
      full_name: user.user_metadata?.full_name || "",
      email: user.email || "",
      password: "",
      role: user.user_metadata?.role || "user",
    });

    setShowEdit(true);
  };

  // Update User
  const updateUser = async () => {
    if (!newUser.full_name.trim() || !newUser.email.trim()) {
      alert("Name and Email are required");
      return;
    }

    if (newUser.password && newUser.password.length < 6) {
      alert("Password must contain at least 6 characters");
      return;
    }

    if (!selectedUser?.id) {
      alert("User ID not found");
      return;
    }

    setSaving(true);

    try {
      const { data, error } = await supabase.functions.invoke(
        "update_user",
        {
          body: {
            userId: selectedUser.id,
            fullName: newUser.full_name,
            email: newUser.email,
            role: newUser.role,
            password: newUser.password || undefined,
          },
        }
      );

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      alert("User updated successfully!");

      setShowEdit(false);
      setSelectedUser(null);
      setNewUser(emptyForm);

      await fetchUsers();
    } catch (error) {
      console.error("Update User Error:", error);
      alert(error.message || "Unable to update user");
    } finally {
      setSaving(false);
    }
  };

  // Delete User
  const deleteUser = async (userId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this user?"
    );

    if (!confirmDelete) return;

    try {
      const { data, error } = await supabase.functions.invoke(
        "delete_user",
        {
          body: { userId },
        }
      );

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      alert("User deleted successfully!");

      await fetchUsers();
    } catch (error) {
      console.error("Delete User Error:", error);
      alert(error.message || "Unable to delete user");
    }
  };

  // Search Users
  const filteredUsers = usersData.filter((user) => {
    const name = user.user_metadata?.full_name || "";
    const email = user.email || "";

    return (
      name.toLowerCase().includes(search.toLowerCase()) ||
      email.toLowerCase().includes(search.toLowerCase())
    );
  });

  // Modal Form
  const renderUserForm = (isEdit = false) => (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.5)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 1000,
      }}
    >
      <div
        style={{
          background: "white",
          padding: "30px",
          borderRadius: "15px",
          width: "350px",
          maxWidth: "90%",
        }}
      >
        <h2>{isEdit ? "Edit User" : "Add User"}</h2>

        <input
          name="full_name"
          placeholder="Full Name"
          value={newUser.full_name}
          onChange={handleChange}
          style={inputStyle}
        />

        <input
          name="email"
          type="email"
          placeholder="Email"
          value={newUser.email}
          onChange={handleChange}
          style={inputStyle}
        />

        <input
          name="password"
          type="password"
          placeholder={
            isEdit ? "New Password (optional)" : "Password"
          }
          value={newUser.password}
          onChange={handleChange}
          style={inputStyle}
        />

        <select
          name="role"
          value={newUser.role}
          onChange={handleChange}
          style={inputStyle}
        >
          <option value="user">User</option>
          <option value="Admin">Admin</option>
        </select>

        <div style={{ display: "flex", gap: "10px", marginTop: "15px" }}>
          <button
            onClick={isEdit ? updateUser : createUser}
            disabled={saving}
            style={primaryButton}
          >
            {saving
              ? "Please wait..."
              : isEdit
              ? "Update User"
              : "Create User"}
          </button>

          <button
            onClick={() => {
              setShowAddUser(false);
              setShowEdit(false);
              setNewUser(emptyForm);
            }}
            style={cancelButton}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <div
        style={{
          marginTop: "55px",
          padding: "30px 20px",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "30px",
          }}
        >
          <div>
            <h2 style={{ margin: 0 }}>Users</h2>
            <p style={{ color: "gray", fontSize: "13px" }}>
              Manage platform users
            </p>
          </div>

          <button
            onClick={() => {
              setNewUser(emptyForm);
              setShowAddUser(true);
            }}
            style={primaryButton}
          >
            Add User
          </button>
        </div>

        {/* Users Table */}
        <div
          style={{
            background: "white",
            padding: "20px",
            borderRadius: "15px",
            boxShadow: "0px 2px 10px rgba(0,0,0,0.1)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "15px",
            }}
          >
            <h3 style={{ color: "gray", fontSize: "16px" }}>
              ALL USERS ({filteredUsers.length})
            </h3>

            {/* Search */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                background: "#f3f4f6",
                borderRadius: "10px",
                padding: "5px 10px",
              }}
            >
              <CiSearch size={20} />

              <input
                type="text"
                placeholder="Search Users..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  border: "none",
                  outline: "none",
                  background: "transparent",
                  padding: "5px",
                }}
              />
            </div>
          </div>

          <div style={{ overflowX: "auto", marginTop: "20px" }}>
            <table
              style={{
                width: "100%",
                minWidth: "650px",
                textAlign: "left",
                borderCollapse: "collapse",
              }}
            >
              <thead>
                <tr style={{ color: "#4e4d4d" }}>
                  <th style={thStyle}>Name</th>
                  <th style={thStyle}>Email</th>
                  <th style={thStyle}>Role</th>
                  <th style={thStyle}>Joined</th>
                  <th style={{ ...thStyle, textAlign: "right" }}>
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5" style={emptyStyle}>
                      Loading users...
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={emptyStyle}>
                      No users found
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((item) => (
                    <tr
                      key={item.id}
                      style={{ borderTop: "1px solid #f3f4f6" }}
                    >
                      <td style={tdStyle}>
                        {item.user_metadata?.full_name || "No Name"}
                      </td>

                      <td style={tdStyle}>{item.email}</td>

                      <td style={tdStyle}>
                        {item.user_metadata?.role || "user"}
                      </td>

                      <td style={tdStyle}>
                        {item.created_at
                          ? new Date(item.created_at).toLocaleDateString()
                          : "N/A"}
                      </td>

                      <td style={{ ...tdStyle, textAlign: "right" }}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: "12px",
                          }}
                        >
                          <FiEye
                            title="View"
                            onClick={() => viewUser(item)}
                            style={iconStyle}
                          />

                          <FiEdit2
                            title="Edit"
                            onClick={() => editUser(item)}
                            style={iconStyle}
                          />

                          <RiDeleteBinLine
                            title="Delete"
                            onClick={() => deleteUser(item.id)}
                            style={{
                              ...iconStyle,
                              color: "#EF4444",
                            }}
                          />
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <AdminHeader />

      {/* Add User Modal */}
      {showAddUser && renderUserForm(false)}

      {/* Edit User Modal */}
      {showEdit && renderUserForm(true)}

      {/* View User Modal */}
      {showView && selectedUser && (
        <div style={overlayStyle}>
          <div style={modalStyle}>
            <h2>User Details</h2>

            <p>
              <b>Name:</b>{" "}
              {selectedUser.user_metadata?.full_name || "No Name"}
            </p>

            <p>
              <b>Email:</b> {selectedUser.email}
            </p>

            <p>
              <b>Role:</b>{" "}
              {selectedUser.user_metadata?.role || "user"}
            </p>

            <p>
              <b>User ID:</b> {selectedUser.id}
            </p>

            <p>
              <b>Joined:</b>{" "}
              {new Date(selectedUser.created_at).toLocaleDateString()}
            </p>

            <button
              onClick={() => {
                setShowView(false);
                setSelectedUser(null);
              }}
              style={cancelButton}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "10px",
  marginTop: "12px",
  border: "1px solid #ddd",
  borderRadius: "8px",
  outline: "none",
};

const primaryButton = {
  background: "#6C4E49",
  color: "white",
  padding: "9px 15px",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
};

const cancelButton = {
  background: "gray",
  color: "white",
  padding: "9px 15px",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
};

const thStyle = {
  padding: "12px",
  fontWeight: "600",
  whiteSpace: "nowrap",
};

const tdStyle = {
  padding: "12px",
  color: "#666",
};

const emptyStyle = {
  padding: "25px",
  textAlign: "center",
  color: "gray",
};

const iconStyle = {
  width: "17px",
  height: "17px",
  padding: "5px",
  cursor: "pointer",
};

const overlayStyle = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.5)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 1000,
};

const modalStyle = {
  background: "white",
  padding: "30px",
  borderRadius: "15px",
  width: "400px",
  maxWidth: "90%",
};

export default User;
