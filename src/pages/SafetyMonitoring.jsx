// import React, { useEffect, useState } from 'react'
// import AdminHeader from '../components/AdminHeader'
// import { GoAlert } from "react-icons/go";
// import { AiOutlineSafety } from "react-icons/ai";
// import { IoLocationOutline } from "react-icons/io5";
// import { supabase } from "../supabase";



// function SafetyMonitring() {

//   const [safetyData, setSafetyData] = useState([]);
//   const [loading, setLoading] = useState(true);

//   const safetyStats = [

//     {
//       title: 'Active Alerts',
//       value: safetyData.filter(
//         (item) => item.alert === "critical"
//       ).length,
//       change: 'Critical alerts',
//       icon: GoAlert,
//     },


//     {
//       title: 'Users Monitored',
//       value: safetyData.length,
//       change: 'Active users',
//       icon: AiOutlineSafety,
//     },


//     {
//       title: 'Check-in Rate',
//       value: safetyData.length > 0 ? "100%" : "0%",
//       change: 'Current rate',
//       icon: IoLocationOutline,
//     }

//   ];

//   useEffect(() => {

//     fetchSafetyData();

//   }, []);

//   const fetchSafetyData = async () => {
//     try {
//       setLoading(true);
//       const { data: usersData } = await supabase.functions.invoke("getUsers");

//       const { data, error } = await supabase
//         .from("notification")
//         .select(`
//         *,
//         trip (
//           trip_name,
//           destination
//         )
//       `)

//         .order("created_at", { ascending: false });

//       if (error) {
//         console.log("SAFETY DATA ERROR:", error.message);
//         return;
//       }
//       const { data: locations, error: locationError } = await supabase
//         .from("location_tracking")
//         .select("*");


//       if (locationError) {
//         console.log("LOCATION ERROR:", locationError.message);
//       }

//       console.log("SAFETY DATA:", data);
//       console.log("FIRST DATA:", data?.[0]);
//       const formattedData = data.map((item) => ({

//         // console.log("")
//         id: item.notification_id,

//         user:
//           usersData?.users?.find(
//             (user) => user.id === item.user_id
//           )?.full_name
//           || item.user_name
//           || "Traveler",


//         trip:
//           item.trip?.trip_name || "No Trip",


//         lastSeen:
//           item.created_at
//             ? new Date(item.created_at).toLocaleString()
//             : "Unknown",


//         // message ko location mat banao
//         lastLocation:
//           item.location_name 
//           || "Location not available",


//         alert:
//           item.notification_type === "Safety Alert"
//             ? "critical"
//             : "info",


//         Status:
//           item.notification_type === "Safety Alert"
//             ? "Send SOS"
//             : "Ping User"
//       }));

//       setSafetyData(formattedData);

//     } catch (error) {
//       console.log("FETCH ERROR:", error);

//     } finally {
//       setLoading(false);
//     }
//   };


//   return (
//     <div>
//       <AdminHeader />
//       <div style={{
//         marginTop: "55px",
//         paddingLeft: "20px",
//         paddingRight: "20px",
//         display: "flex",
//         flexDirection: "column",
//         gap: "30px"
//       }}>
//         {/* Heading Section */}
//         <div style={{
//           paddingTop: "30px",
//           display: "flex",
//           justifyContent: "space-between",
//           alignItems: "center"
//         }}>
//           <div style={{
//             display: "flex",
//             flexDirection: "column"
//           }}>
//             <p style={{
//               fontWeight: "600",
//               fontSize: "24px",
//               margin: "0px"
//             }}>Safety Monitoring</p>
//             <p style={{
//               color: "gray",
//               fontSize: "13px",
//               marginTop: "5px"
//             }}>Monitor traveler safety and alerts</p>
//           </div>
//         </div>
//         {/* Stats Cards */}
//         <div style={{
//           display: "flex",
//           gap: "20px"
//         }}> {safetyStats.map((item, index) => {
//           const Icon = item.icon;
//           return (
//             <div key={index} style={{
//               background: "white",
//               padding: "20px",
//               display: "flex",
//               justifyContent: "space-between",
//               boxShadow: "0px 2px 10px rgba(0,0,0,0.1)",
//               borderRadius: "15px",
//               width: "100%"
//             }}>
//               {/* Left Side */}
//               <div style={{
//                 display: "flex",
//                 flexDirection: "column",
//                 gap: "5px"
//               }}>
//                 <p style={{ color: "gray", margin: "0px" }}>{item.title}</p>
//                 <p style={{
//                   fontWeight: "500",
//                   fontSize: "24px",
//                   margin: "0px"
//                 }}>{item.value}</p>
//                 <p style={{
//                   fontSize: "13px",
//                   color: "rgb(66,139,66)",
//                   margin: "0px"
//                 }}>{item.change}</p>
//               </div>
//               {/* Icon */}
//               <div>
//                 <Icon style={{
//                   background: "rgba(9,48,86,0.1)",
//                   color: "rgba(9,48,86,0.8)",
//                   padding: "10px",
//                   width: "43px",
//                   height: "43px",
//                   borderRadius: "20%"
//                 }} />
//               </div>
//             </div>
//           )
//         })}
//         </div>
//         {/* Table Section */}
//         <div style={{
//           background: "white",
//           padding: "20px",
//           borderRadius: "15px",
//           boxShadow: "0px 2px 10px rgba(0,0,0,0.1)",
//           marginBottom: "30px"
//         }}>
//           {/* Header */}
//           <div style={{
//             display: "flex",
//             justifyContent: "space-between",
//             alignItems: "center"
//           }}>
//             <h1 style={{
//               fontSize: "16px",
//               marginBottom: "10px",
//               color: "gray"
//             }}>Inactive Users & Alerts</h1>
//           </div>
//           {/* Table */}
//           <div style={{
//             marginTop: "20px",
//             marginBottom: "20px"
//           }}>
//             <table style={{
//               width: "100%",
//               textAlign: "left",
//               borderCollapse: "collapse"
//             }}>
//               {/* Table Head */}
//               <thead>
//                 <tr style={{
//                   color: "#4e4d4d"
//                 }}>
//                   <th style={{
//                     fontWeight: "600",
//                     paddingTop: "10px",
//                     paddingBottom: "10px",
//                     paddingLeft: "20px"
//                   }}> User</th>
//                   <th style={{ fontWeight: "600" }}>Trip</th>
//                   <th style={{ fontWeight: "600" }}>Last Seen</th>
//                   <th style={{ fontWeight: "600" }}>Last Location</th>
//                   <th style={{ fontWeight: "600" }}>Alert Level</th>
//                   <th style={{
//                     fontWeight: "600",
//                     textAlign: "right",
//                     paddingRight: "20px"
//                   }}>Action
//                   </th>
//                 </tr>
//               </thead>
//               {/* Table Body */}
//               <tbody>

//                 {
//                   loading ?

//                     <tr>
//                       <td colSpan="6" style={{ textAlign: "center" }}>
//                         Loading Safety Data...
//                       </td>
//                     </tr>

//                     :

//                     safetyData.map((item, index) => (

//                       <tr key={index} style={{ borderTop: "1px solid #f3f4f6" }}>

//                         {/* User */}
//                         <td style={{
//                           color: "#4e4d4d",
//                           fontWeight: "500",
//                           paddingTop: "10px",
//                           paddingBottom: "10px",
//                           paddingLeft: "20px"
//                         }}>
//                           {item.user}
//                         </td>


//                         {/* Trip */}
//                         <td style={{ color: "gray" }}>
//                           {item.trip}
//                         </td>


//                         {/* Last Seen */}
//                         <td style={{ color: "gray" }}>
//                           {item.lastSeen}
//                         </td>


//                         {/* Location */}
//                         <td style={{ color: "#4e4d4d" }}>
//                           <div style={{
//                             display: "flex",
//                             alignItems: "center",
//                             gap: "10px"
//                           }}>
//                             <IoLocationOutline />
//                             {item.lastLocation}
//                           </div>
//                         </td>


//                         {/* Alert */}
//                         <td>

//                           <span
//                             style={{
//                               fontSize: "12px",
//                               paddingLeft: "5px",
//                               paddingRight: "5px",
//                               textAlign: "center",
//                               borderRadius: "999px",

//                               ...(item.alert === "warning" && {
//                                 color: "#ea580c",
//                                 background: "#ffedd5",
//                                 border: "1px solid #fdba74"
//                               }),

//                               ...(item.alert === "critical" && {
//                                 color: "#ef4444",
//                                 background: "#fee2e2",
//                                 border: "1px solid #fca5a5"
//                               }),

//                               ...(item.alert === "info" && {
//                                 color: "#3b82f6",
//                                 background: "#dbeafe",
//                                 border: "1px solid #93c5fd"
//                               })

//                             }}
//                           >
//                             {item.alert}
//                           </span>

//                         </td>


//                         {/* Action */}
//                         <td style={{
//                           textAlign: "right",
//                           paddingRight: "10px"
//                         }}>

//                           <span
//                             style={{
//                               paddingLeft: "10px",
//                               paddingRight: "10px",
//                               paddingTop: "5px",
//                               paddingBottom: "5px",
//                               borderRadius: "10px",
//                               color: "white",

//                               ...(item.Status === "Ping User" && {
//                                 background: "#b87333"
//                               }),
//                               ...(item.Status === "Check User" && {
//                                 background: "#f59e0b"
//                               }),

//                               ...(item.Status === "Send SOS" && {
//                                 background: "#ef4444"
//                               })

//                             }}
//                           >
//                             {item.Status}
//                           </span>

//                         </td>


//                       </tr>

//                     ))

//                 }

//               </tbody>
//             </table>
//           </div>
//         </div>

//       </div>
//     </div>
//   )
// }


// export default SafetyMonitring




import React, { useEffect, useState } from 'react'
import AdminHeader from '../components/AdminHeader'
import { GoAlert } from "react-icons/go";
import { AiOutlineSafety } from "react-icons/ai";
import { IoLocationOutline } from "react-icons/io5";
import { supabase } from "../supabase";

// Itne minutes se location update nahi aayi to user "warning" (inactive) hoga
const INACTIVE_MINUTES = 30;

function SafetyMonitoring() {

  const [safetyData, setSafetyData] = useState([]);
  const [loading, setLoading] = useState(true);

  const monitoredCount = safetyData.length;
  const activeCount = safetyData.filter((item) => item.alert !== "warning").length;

  const safetyStats = [
    {
      title: 'Active Alerts',
      value: safetyData.filter((item) => item.alert === "critical").length,
      change: 'Critical alerts',
      icon: GoAlert,
    },
    {
      title: 'Users Monitored',
      value: monitoredCount,
      change: 'Active users',
      icon: AiOutlineSafety,
    },
    {
      title: 'Check-in Rate',
      value: monitoredCount > 0
        ? `${Math.round((activeCount / monitoredCount) * 100)}%`
        : "0%",
      change: 'Current rate',
      icon: IoLocationOutline,
    }
  ];

  useEffect(() => {
    fetchSafetyData();
  }, []);

  const fetchSafetyData = async () => {
    try {
      setLoading(true);

      // 1. Users (naam ke liye)
      const { data: usersData } = await supabase.functions.invoke("getUsers");

      // 2. Location tracking + trip name
      const { data: locations, error: locationError } = await supabase
        .from("location_tracking")
        .select(`
          location_id,
          user_id,
          trip_id,
          location_name,
          latitude,
          longitude,
          created_at,
          trip (
            trip_name,
            destination
          )
        `)
        .order("created_at", { ascending: false });

      if (locationError) {
        console.log("LOCATION ERROR:", locationError.message);
        return;
      }

      // 3. Safety alerts (notification table se, sirf unread)
      const { data: alerts, error: alertError } = await supabase
        .from("notification")
        .select("user_id, trip_id, notification_type, is_read")
        .eq("notification_type", "Safety Alert")
        .eq("is_read", false);

      if (alertError) {
        console.log("ALERT ERROR:", alertError.message);
      }

      // 4. Saare records dikhane hain (latest pehle, kyunke order desc hai)
      // 5. Table ke liye format
      const formatted = (locations || []).map((loc) => {
        const user = usersData?.users?.find((u) => u.id === loc.user_id);

        const hasSafetyAlert = (alerts || []).some(
          (a) => a.user_id === loc.user_id && a.trip_id === loc.trip_id
        );

        const minutesAgo =
          (Date.now() - new Date(loc.created_at).getTime()) / 60000;

        let alert = "info";
        if (hasSafetyAlert) alert = "critical";
        else if (minutesAgo > INACTIVE_MINUTES) alert = "warning";

        const hasCoords = loc.latitude != null && loc.longitude != null;

        return {
          id: loc.location_id,
          user: user?.full_name || user?.email || "Traveler",
          trip: loc.trip?.trip_name || "No Trip",
          lastSeen: loc.created_at
            ? new Date(loc.created_at).toLocaleString()
            : "Unknown",
          lastLocation:
            loc.location_name ||
            (hasCoords
              ? `${Number(loc.latitude).toFixed(4)}, ${Number(loc.longitude).toFixed(4)}`
              : "Location not available"),
          latitude: loc.latitude,
          longitude: loc.longitude,
          alert,
          Status:
            alert === "critical" ? "Send SOS"
              : alert === "warning" ? "Check User"
                : "Ping User"
        };
      });

      setSafetyData(formatted);

    } catch (error) {
      console.log("FETCH ERROR:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <AdminHeader />
      <div style={{
        marginTop: "55px",
        paddingLeft: "20px",
        paddingRight: "20px",
        display: "flex",
        flexDirection: "column",
        gap: "30px"
      }}>
        {/* Heading Section */}
        <div style={{
          paddingTop: "30px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }}>
          <div style={{
            display: "flex",
            flexDirection: "column"
          }}>
            <p style={{
              fontWeight: "600",
              fontSize: "24px",
              margin: "0px"
            }}>Safety Monitoring</p>
            <p style={{
              color: "gray",
              fontSize: "13px",
              marginTop: "5px"
            }}>Monitor traveler safety and alerts</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div style={{
          display: "flex",
          gap: "20px"
        }}>
          {safetyStats.map((item, index) => {
            const Icon = item.icon;
            return (
              <div key={index} style={{
                background: "white",
                padding: "20px",
                display: "flex",
                justifyContent: "space-between",
                boxShadow: "0px 2px 10px rgba(0,0,0,0.1)",
                borderRadius: "15px",
                width: "100%"
              }}>
                {/* Left Side */}
                <div style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "5px"
                }}>
                  <p style={{ color: "gray", margin: "0px" }}>{item.title}</p>
                  <p style={{
                    fontWeight: "500",
                    fontSize: "24px",
                    margin: "0px"
                  }}>{item.value}</p>
                  <p style={{
                    fontSize: "13px",
                    color: "rgb(66,139,66)",
                    margin: "0px"
                  }}>{item.change}</p>
                </div>
                {/* Icon */}
                <div>
                  <Icon style={{
                    background: "rgba(9,48,86,0.1)",
                    color: "rgba(9,48,86,0.8)",
                    padding: "10px",
                    width: "43px",
                    height: "43px",
                    borderRadius: "20%"
                  }} />
                </div>
              </div>
            )
          })}
        </div>

        {/* Table Section */}
        <div style={{
          background: "white",
          padding: "20px",
          borderRadius: "15px",
          boxShadow: "0px 2px 10px rgba(0,0,0,0.1)",
          marginBottom: "30px"
        }}>
          {/* Header */}
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center"
          }}>
            <h1 style={{
              fontSize: "16px",
              marginBottom: "10px",
              color: "gray"
            }}>Inactive Users & Alerts</h1>
          </div>

          {/* Table */}
          <div style={{
            marginTop: "20px",
            marginBottom: "20px"
          }}>
            <table style={{
              width: "100%",
              textAlign: "left",
              borderCollapse: "collapse"
            }}>
              {/* Table Head */}
              <thead>
                <tr style={{ color: "#4e4d4d" }}>
                  <th style={{
                    fontWeight: "600",
                    paddingTop: "10px",
                    paddingBottom: "10px",
                    paddingLeft: "20px"
                  }}>User</th>
                  <th style={{ fontWeight: "600" }}>Trip</th>
                  <th style={{ fontWeight: "600" }}>Last Seen</th>
                  <th style={{ fontWeight: "600" }}>Last Location</th>
                  <th style={{ fontWeight: "600" }}>Alert Level</th>
                  <th style={{
                    fontWeight: "600",
                    textAlign: "right",
                    paddingRight: "20px"
                  }}>Action</th>
                </tr>
              </thead>

              {/* Table Body */}
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: "center", padding: "20px" }}>
                      Loading Safety Data...
                    </td>
                  </tr>
                ) : safetyData.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: "center", padding: "20px", color: "gray" }}>
                      No location data found
                    </td>
                  </tr>
                ) : (
                  safetyData.map((item) => (
                    <tr key={item.id} style={{ borderTop: "1px solid #f3f4f6" }}>

                      {/* User */}
                      <td style={{
                        color: "#4e4d4d",
                        fontWeight: "500",
                        paddingTop: "10px",
                        paddingBottom: "10px",
                        paddingLeft: "20px"
                      }}>
                        {item.user}
                      </td>

                      {/* Trip */}
                      <td style={{ color: "gray" }}>
                        {item.trip}
                      </td>

                      {/* Last Seen */}
                      <td style={{ color: "gray" }}>
                        {item.lastSeen}
                      </td>

                      {/* Location (click karne par Google Maps khulega) */}
                      <td style={{ color: "#4e4d4d" }}>
                        {item.latitude != null && item.longitude != null ? (
                          <a
                            href={`https://www.google.com/maps?q=${item.latitude},${item.longitude}`}
                            target="_blank"
                            rel="noreferrer"
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "10px",
                              color: "#4e4d4d",
                              textDecoration: "none"
                            }}
                          >
                            <IoLocationOutline />
                            {item.lastLocation}
                          </a>
                        ) : (
                          <div style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "10px"
                          }}>
                            <IoLocationOutline />
                            {item.lastLocation}
                          </div>
                        )}
                      </td>

                      {/* Alert */}
                      <td>
                        <span
                          style={{
                            fontSize: "12px",
                            paddingLeft: "5px",
                            paddingRight: "5px",
                            textAlign: "center",
                            borderRadius: "999px",

                            ...(item.alert === "warning" && {
                              color: "#ea580c",
                              background: "#ffedd5",
                              border: "1px solid #fdba74"
                            }),
                            ...(item.alert === "critical" && {
                              color: "#ef4444",
                              background: "#fee2e2",
                              border: "1px solid #fca5a5"
                            }),
                            ...(item.alert === "info" && {
                              color: "#3b82f6",
                              background: "#dbeafe",
                              border: "1px solid #93c5fd"
                            })
                          }}
                        >
                          {item.alert}
                        </span>
                      </td>

                      {/* Action */}
                      <td style={{
                        textAlign: "right",
                        paddingRight: "10px"
                      }}>
                        <span
                          style={{
                            paddingLeft: "10px",
                            paddingRight: "10px",
                            paddingTop: "5px",
                            paddingBottom: "5px",
                            borderRadius: "10px",
                            color: "white",

                            ...(item.Status === "Ping User" && {
                              background: "#b87333"
                            }),
                            ...(item.Status === "Check User" && {
                              background: "#f59e0b"
                            }),
                            ...(item.Status === "Send SOS" && {
                              background: "#ef4444"
                            })
                          }}
                        >
                          {item.Status}
                        </span>
                      </td>

                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  )
}

export default SafetyMonitoring