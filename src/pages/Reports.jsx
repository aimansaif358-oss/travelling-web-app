import { supabase } from "../supabase";
import { MdOutlineFileDownload } from "react-icons/md";
import AdminHeader from "../components/AdminHeader";
import { MdOutlineTravelExplore } from "react-icons/md";
import {
  FaUsers,
  FaMoneyBillWave,
  FaMapMarkedAlt
} from "react-icons/fa";
import React, { useEffect, useState } from "react";

function Reports() {
  const [cards, setCards] = useState([]);
  const [monthlyReport, setMonthlyReport] = useState([]);
  const [topPlaces, setTopPlaces] = useState([]);
  const [safetyReport, setSafetyReport] = useState([]);

  // Fetch All Reports
  const fetchReports = async () => {
    try {
      // Total Trips
      const {
        count: tripCount,
        error: tripError
      } = await supabase
        .from("trip")
        .select("*", { count: "exact", head: true });

      if (tripError) throw tripError;

      // Total Expenses
      const {
        data: expenseData,
        error: expenseError
      } = await supabase
        .from("Expense")
        .select("amount");

      if (expenseError) throw expenseError;

      const totalExpense = expenseData?.reduce(
        (sum, item) => sum + Number(item.amount || 0),
        0
      ) || 0;

      // Popular Places
      const {
        count: placeCount,
        error: placeError
      } = await supabase
        .from("popular_places")
        .select("*", { count: "exact", head: true });

      if (placeError) throw placeError;

      // Total Users (Edge Function)
      const {
        data: usersData,
        error: usersError
      } = await supabase.functions.invoke("getUsers");

      if (usersError) throw usersError;

      const totalUsers =
        usersData?.users?.length ||
        usersData?.length ||
        0;

      // Dashboard Cards
      setCards([
        {
          title: "Total Trips",
          value: tripCount || 0,
          icon: <MdOutlineTravelExplore />,
          detail: "Registered Trips"
        },
        {
          title: "Total Users",
          value: totalUsers,
          icon: <FaUsers />,
          detail: "Registered Users"
        },
        {
          title: "Total Expenses",
          value: `Rs ${totalExpense}`,
          icon: <FaMoneyBillWave />,
          detail: "Trip Expenses"
        },
        {
          title: "Popular Places",
          value: placeCount || 0,
          icon: <FaMapMarkedAlt />,
          detail: "Travel Destinations"
        }
      ]);

      // Monthly Report
      const {
        data: trips,
        error: tripsError
      } = await supabase
        .from("trip")
        .select("start_trip, user_id");

      if (tripsError) throw tripsError;

      const report = {};

      trips?.forEach((trip) => {
        if (!trip.start_trip) return;

        const date = new Date(trip.start_trip);

        if (isNaN(date.getTime())) return;

        const month = date.toLocaleString("default", {
          month: "long"
        });

        if (!report[month]) {
          report[month] = {
            month: month,
            trips: 0,
            users: new Set()
          };
        }

        report[month].trips += 1;

        if (trip.user_id) {
          report[month].users.add(trip.user_id);
        }
      });

      const finalReport = Object.values(report).map((item) => ({
        month: item.month,
        trips: item.trips,
        users: item.users.size
      }));

      setMonthlyReport(finalReport);

      // Top Destinations
      const {
        data: places,
        error: topPlacesError
      } = await supabase
        .from("popular_places")
        .select("*")
        .order("rating", { ascending: false })
        .limit(3);

      if (topPlacesError) throw topPlacesError;

      setTopPlaces(places || []);

      // Safety Report
      const {
        data: notifications,
        error: notificationError
      } = await supabase
        .from("notification")
        .select("*");

      if (notificationError) throw notificationError;

      setSafetyReport(notifications || []);

    } catch (error) {
      console.error("Reports Error:", error.message);
    }
  };

  // Fetch reports only once
  useEffect(() => {
    fetchReports();
  }, []);

  // Download CSV Report
  const downloadReport = () => {
    let csv = "Month,Trips,Users\n";

    monthlyReport.forEach((item) => {
      csv += `${item.month},${item.trips},${item.users}\n`;
    });

    const blob = new Blob(
      [csv],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "Travel_Report.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.URL.revokeObjectURL(url);
  };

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
          marginTop: "30px"
        }}
      >
        <div>
          <h1
            style={{
              color: "#093056",
              fontSize: "30px"
            }}
          >
            Reports
          </h1>

          <p style={{ color: "#777" }}>
            Analyze trips, users, expenses and safety activities
          </p>
        </div>

        <button
          onClick={downloadReport}
          style={{
            background: "#093056",
            color: "white",
            border: "none",
            padding: "12px 18px",
            borderRadius: "10px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            cursor: "pointer"
          }}
        >
          <MdOutlineFileDownload size={22} />
          Download Report
        </button>
      </div>

      {/* Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4,1fr)",
          gap: "20px",
          marginTop: "30px"
        }}
      >
        {cards.map((item, index) => (
          <div
            key={item.title}
            style={{
              background: "white",
              padding: "22px",
              borderRadius: "15px",
              boxShadow: "0 5px 15px rgba(0,0,0,0.08)"
            }}
          >
            <div
              style={{
                width: "45px",
                height: "45px",
                borderRadius: "50%",
                background: "#093056",
                color: "white",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                fontSize: "22px"
              }}
            >
              {item.icon}
            </div>

            <h2
              style={{
                color: "#093056",
                marginBottom: "5px"
              }}
            >
              {item.value}
            </h2>

            <h3>{item.title}</h3>

            <p style={{ color: "#777" }}>
              {item.detail}
            </p>
          </div>
        ))}
      </div>

      {/* Monthly Report Table */}
      <div
        style={{
          background: "white",
          marginTop: "35px",
          padding: "25px",
          borderRadius: "15px",
          boxShadow: "0 5px 15px rgba(0,0,0,0.08)"
        }}
      >
        <h2 style={{ color: "#093056" }}>
          Monthly Travel Report
        </h2>

        <table
          style={{
            width: "100%",
            marginTop: "20px",
            borderCollapse: "collapse"
          }}
        >
          <thead>
            <tr
              style={{
                background: "#093056",
                color: "white"
              }}
            >
              <th style={{ padding: "12px" }}>
                Month
              </th>

              <th style={{ padding: "12px" }}>
                Total Trips
              </th>

              <th style={{ padding: "12px" }}>
                New Users
              </th>
            </tr>
          </thead>

          <tbody>
            {monthlyReport.map((item, index) => (
              <tr
                key={item.month}
                style={{
                  borderBottom: "1px solid #ddd"
                }}
              >
                <td
                  style={{
                    padding: "12px",
                    textAlign: "center"
                  }}
                >
                  {item.month}
                </td>

                <td
                  style={{
                    padding: "12px",
                    textAlign: "center"
                  }}
                >
                  {item.trips}
                </td>

                <td
                  style={{
                    padding: "12px",
                    textAlign: "center"
                  }}
                >
                  {item.users}
                </td>
              </tr>
            ))}

            {monthlyReport.length === 0 && (
              <tr>
                <td
                  colSpan="3"
                  style={{
                    padding: "20px",
                    textAlign: "center"
                  }}
                >
                  No monthly report data available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Bottom Reports */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2,1fr)",
          gap: "20px",
          marginTop: "30px"
        }}
      >
        {/* Safety Report */}
        <div
          style={{
            background: "white",
            padding: "25px",
            borderRadius: "15px"
          }}
        >
          <h2 style={{ color: "#093056" }}>
            Safety Report
          </h2>

          <p>
            Total Notifications : {safetyReport.length}
          </p>

          <p>
            Emergency Alerts :{" "}
            {
              safetyReport.filter(
                (item) =>
                  item.notification_type === "Emergency"
              ).length
            }
          </p>

          <p>
            Safe Trips :{" "}
            {Math.max(0, 100 - safetyReport.length)}%
          </p>
        </div>

        {/* Top Destinations */}
        <div
          style={{
            background: "white",
            padding: "25px",
            borderRadius: "15px"
          }}
        >
          <h2 style={{ color: "#093056" }}>
            Top Destinations
          </h2>

          {topPlaces.map((place, index) => (
            <p key={place.id || place.place_id || index}>
              {index + 1}. {place.name}
            </p>
          ))}

          {topPlaces.length === 0 && (
            <p>No popular places available</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Reports;



