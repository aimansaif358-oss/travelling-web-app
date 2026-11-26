import React, { useEffect, useState } from "react";
import AdminHeader from "../components/AdminHeader";
import { supabase } from "../supabase";

import {
  IoIosNotificationsOutline,
  IoMdCheckmarkCircleOutline
} from "react-icons/io";

import { IoWarningOutline } from "react-icons/io5";
import { AiOutlineInfoCircle } from "react-icons/ai";

import {
  MdDeleteOutline,
  MdOutlineMarkEmailRead
} from "react-icons/md";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch Notifications from Supabase
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const { data, error, count } = await supabase
        .from("notification")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false });

      if (error) throw error;

      console.log("TOTAL COUNT:", count);
      console.log("FETCHED DATA:", data);
      console.log("FETCHED LENGTH:", data?.length);

      setNotifications(data || []);

    } catch (err) {
      console.error("FETCH ERROR:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Load notifications when page opens
  useEffect(() => {
    fetchNotifications();
  }, []);

  // Mark Notification as Read
  const markRead = async (id) => {
    try {
      const { error } = await supabase
        .from("notification")
        .update({ is_read: true })
        .eq("notification_id", id);

      if (error) throw error;

      setNotifications((previous) =>
        previous.map((item) =>
          item.notification_id === id
            ? { ...item, is_read: true }
            : item
        )
      );

    } catch (err) {
      console.error("Mark Read Error:", err.message);
      alert("Unable to mark notification as read.");
    }
  };

  // Delete Notification
  const deleteNotification = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this notification?"
    );

    if (!confirmDelete) return;

    try {
      const { error } = await supabase
        .from("notification")
        .delete()
        .eq("notification_id", id);

      if (error) throw error;

      setNotifications((previous) =>
        previous.filter(
          (item) => item.notification_id !== id
        )
      );

    } catch (err) {
      console.error("Delete Error:", err.message);
      alert("Unable to delete notification.");
    }
  };

  // Get Notification Status
  const getStatus = (type) => {
    const value = (type || "").toLowerCase();

    if (
      value.includes("safety") ||
      value.includes("emergency") ||
      value.includes("alert") ||
      value.includes("warning")
    ) {
      return "warning";
    }

    if (
      value.includes("expense") ||
      value.includes("success") ||
      value.includes("payment")
    ) {
      return "success";
    }

    return "info";
  };

  // Get Notification Icon
  const getIcon = (status) => {
    if (status === "warning") {
      return <IoWarningOutline />;
    }

    if (status === "success") {
      return <IoMdCheckmarkCircleOutline />;
    }

    return <AiOutlineInfoCircle />;
  };

  // Get Notification Color
  const getColor = (status) => {
    if (status === "warning") return "#dc2626";
    if (status === "success") return "#16a34a";

    return "#093056";
  };

  // Format Notification Time
  const getTime = (date) => {
    if (!date) return "Time unavailable";

    const notificationDate = new Date(date);

    if (isNaN(notificationDate.getTime())) {
      return "Time unavailable";
    }

    const seconds = Math.floor(
      (Date.now() - notificationDate.getTime()) / 1000
    );

    if (seconds < 60) return "Just now";

    const minutes = Math.floor(seconds / 60);

    if (minutes < 60) {
      return `${minutes} minutes ago`;
    }

    const hours = Math.floor(minutes / 60);

    if (hours < 24) {
      return `${hours} hours ago`;
    }

    const days = Math.floor(hours / 24);

    if (days < 30) {
      return `${days} days ago`;
    }

    return notificationDate.toLocaleDateString();
  };

  const unreadCount = notifications.filter(
    (item) => !item.is_read
  ).length;

  return (
    <div
      style={{
        background: "#f6f8fb",
        minHeight: "100vh",
        padding: "20px"
      }}
    >
      <AdminHeader />

      {/* Page Heading */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: "25px"
        }}
      >
        <div>
          <h1
            style={{
              color: "#093056",
              fontSize: "30px"
            }}
          >
            Notifications
          </h1>

          <p style={{ color: "#777" }}>
            Manage safety alerts, trip updates and user activities
          </p>
        </div>

        <div
          style={{
            background: "#093056",
            color: "white",
            padding: "12px 20px",
            borderRadius: "12px",
            display: "flex",
            alignItems: "center",
            gap: "8px"
          }}
        >
          <IoIosNotificationsOutline size={25} />

          {unreadCount}

          New Alerts
        </div>
      </div>

      {/* Notifications List */}
      <div
        style={{
          background: "white",
          marginTop: "30px",
          padding: "25px",
          borderRadius: "15px",
          boxShadow: "0 8px 20px rgba(0,0,0,0.08)"
        }}
      >
        {loading && (
          <p style={{ textAlign: "center", color: "#777" }}>
            Loading notifications...
          </p>
        )}

        {error && (
          <p style={{ color: "red" }}>
            Error: {error}
          </p>
        )}

        {!loading && !error && notifications.length === 0 && (
          <p
            style={{
              textAlign: "center",
              color: "#777",
              padding: "30px"
            }}
          >
            No notifications available.
          </p>
        )}

        {!loading && !error && notifications.map((item) => {
          const status = getStatus(item.notification_type);
          const color = getColor(status);

          return (
            <div
              key={item.notification_id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "18px",
                marginBottom: "15px",
                borderRadius: "12px",
                background: item.is_read ? "#ffffff" : "#edf5ff",
                borderLeft: `5px solid ${color}`
              }}
            >
              {/* Notification Information */}
              <div
                style={{
                  display: "flex",
                  gap: "15px",
                  alignItems: "center"
                }}
              >
                <div
                  style={{
                    width: "45px",
                    height: "45px",
                    minWidth: "45px",
                    borderRadius: "50%",
                    background: color,
                    color: "white",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "25px"
                  }}
                >
                  {getIcon(status)}
                </div>

                <div>
                  <h3
                    style={{
                      margin: "0",
                      color: "#093056"
                    }}
                  >
                    {item.title || "Notification"}
                  </h3>

                  <p
                    style={{
                      margin: "8px 0",
                      color: "#555"
                    }}
                  >
                    {item.message || "No description available"}
                  </p>

                  <small style={{ color: "#888" }}>
                    {item.notification_type || "General"} •{" "}
                    {getTime(item.created_at)}
                  </small>

                  {!item.is_read && (
                    <span
                      style={{
                        marginLeft: "10px",
                        color: "#093056",
                        fontSize: "12px",
                        fontWeight: "bold"
                      }}
                    >
                      NEW
                    </span>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  alignItems: "center"
                }}
              >
                {!item.is_read && (
                  <button
                    title="Mark as read"
                    onClick={() => markRead(item.notification_id)}
                    style={{
                      background: "#093056",
                      color: "white",
                      border: "none",
                      padding: "10px",
                      borderRadius: "8px",
                      cursor: "pointer"
                    }}
                  >
                    <MdOutlineMarkEmailRead size={20} />
                  </button>
                )}

                <button
                  title="Delete notification"
                  onClick={() =>
                    deleteNotification(item.notification_id)
                  }
                  style={{
                    background: "#fee2e2",
                    color: "#dc2626",
                    border: "none",
                    padding: "10px",
                    borderRadius: "8px",
                    cursor: "pointer"
                  }}
                >
                  <MdDeleteOutline size={22} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Notifications;








