import React, { useEffect, useState } from "react";
import AdminHeader from "../components/AdminHeader";
import { IoSettingsOutline } from "react-icons/io5";
import { supabase } from "../supabase";

function Settings() {
  const [platformName, setPlatformName] = useState("Travel Together");
  const [email, setEmail] = useState("");

  const [emailNotifications, setEmailNotifications] = useState(true);
  const [safety, setSafety] = useState(true);
  const [weekly, setWeekly] = useState(false);

  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  // Load Settings from Supabase
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);

        const {
          data: { user },
          error: authError
        } = await supabase.auth.getUser();

        if (authError) throw authError;

        if (!user) {
          setMessage("Please login first.");
          return;
        }

        setUserId(user.id);
        setEmail(user.email || "");

        const { data, error } = await supabase
          .from("admin_settings")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle();

        if (error) throw error;

        if (data) {
          setPlatformName(data.platform_name || "Travel Together");
          setEmailNotifications(data.email_notifications);
          setSafety(data.safety_notifications);
          setWeekly(data.weekly_reports);
        }
      } catch (error) {
        console.error("Settings Error:", error.message);
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  // Save Settings
  const saveSettings = async () => {
    if (!userId) {
      setMessage("Please login first.");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      // Save notification and platform settings
      const { error } = await supabase
        .from("admin_settings")
        .upsert(
          {
            user_id: userId,
            platform_name: platformName,
            email_notifications: emailNotifications,
            safety_notifications: safety,
            weekly_reports: weekly,
            updated_at: new Date().toISOString()
          },
          { onConflict: "user_id" }
        );

      if (error) throw error;

      // Update Admin Email through Supabase Auth
      const {
        data: { user },
        error: emailError
      } = await supabase.auth.getUser();

      if (emailError) throw emailError;

      if (email !== user.email) {
        const { error: updateError } =
          await supabase.auth.updateUser({
            email: email
          });

        if (updateError) throw updateError;

        setMessage(
          "Settings saved. Email update may require confirmation."
        );
      } else {
        setMessage("Settings saved successfully!");
      }
    } catch (error) {
      console.error("Save Settings Error:", error.message);
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  };

  // Reusable Toggle
  const Toggle = ({ value, onChange }) => (
    <div
      role="switch"
      aria-checked={value}
      tabIndex={0}
      onClick={() => onChange(!value)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onChange(!value);
        }
      }}
      style={{
        display: "flex",
        alignItems: "center",
        width: "48px",
        height: "24px",
        borderRadius: "999px",
        cursor: "pointer",
        transition: "0.3s",
        background: value ? "#093056" : "#d1d5db"
      }}
    >
      <span
        style={{
          background: "white",
          width: "20px",
          height: "20px",
          borderRadius: "50%",
          marginLeft: value ? "26px" : "3px",
          transition: "0.3s"
        }}
      />
    </div>
  );

  const inputStyle = {
    border: "2px solid #ccc",
    borderRadius: "10px",
    padding: "10px 20px",
    outline: "none",
    width: "100%",
    boxSizing: "border-box"
  };

  const cardStyle = {
    background: "white",
    width: "50%",
    padding: "30px",
    borderRadius: "15px",
    boxShadow: "0px 2px 10px rgba(0,0,0,0.1)",
    boxSizing: "border-box"
  };

  if (loading) {
    return (
      <div style={{ background: "#f6f8fb", minHeight: "100vh" }}>
        <AdminHeader />
        <p style={{ padding: "30px" }}>Loading settings...</p>
      </div>
    );
  }

  return (
    <div
      style={{
        background: "#f6f8fb",
        minHeight: "100vh",
        paddingBottom: "30px"
      }}
    >
      <AdminHeader />

      <div
        style={{
          marginTop: "55px",
          paddingLeft: "20px",
          paddingRight: "20px",
          display: "flex",
          flexDirection: "column",
          gap: "30px"
        }}
      >
        {/* Heading */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            paddingTop: "30px"
          }}
        >
          <IoSettingsOutline
            style={{
              background: "rgba(9,48,86,0.1)",
              color: "rgba(9,48,86,0.8)",
              padding: "10px",
              width: "42px",
              height: "42px",
              borderRadius: "25%"
            }}
          />

          <h1 style={{ fontWeight: "600", fontSize: "24px", margin: 0 }}>
            Settings
          </h1>
        </div>

        {/* General Settings */}
        <div style={cardStyle}>
          <h1 style={{ fontSize: "16px", marginBottom: "10px", color: "gray" }}>
            General Settings
          </h1>

          <div style={{ marginTop: "20px" }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px"
              }}
            >
              <label>Platform Name</label>

              <input
                type="text"
                value={platformName}
                onChange={(e) => setPlatformName(e.target.value)}
                style={inputStyle}
                placeholder="Enter platform name"
              />
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                marginTop: "20px"
              }}
            >
              <label>Admin Email</label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={inputStyle}
                placeholder="Enter admin email"
              />
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div style={cardStyle}>
          <h1 style={{ fontSize: "16px", marginBottom: "10px", color: "gray" }}>
            NOTIFICATIONS
          </h1>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "20px",
              marginTop: "20px"
            }}
          >
            {/* Email Notifications */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <h4>Email Notifications</h4>

              <Toggle
                value={emailNotifications}
                onChange={setEmailNotifications}
              />
            </div>

            {/* Safety Alerts */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <h4>Safety Alert Notifications</h4>

              <Toggle value={safety} onChange={setSafety} />
            </div>

            {/* Weekly Reports */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <h4>Weekly Report Summary</h4>

              <Toggle value={weekly} onChange={setWeekly} />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div style={{ width: "50%" }}>
          <button
            onClick={saveSettings}
            disabled={saving}
            style={{
              background: "#093056",
              color: "white",
              border: "none",
              padding: "12px 25px",
              borderRadius: "10px",
              cursor: saving ? "not-allowed" : "pointer",
              opacity: saving ? 0.7 : 1,
              fontSize: "15px"
            }}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>

          {message && (
            <p
              style={{
                marginTop: "12px",
                color: message.toLowerCase().includes("error") ||
                  message.toLowerCase().includes("failed")
                  ? "red"
                  : "green"
              }}
            >
              {message}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Settings;
