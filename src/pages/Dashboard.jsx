import AdminHeader from '../components/AdminHeader'
import { LuUsersRound } from "react-icons/lu";
import { MdCardTravel, MdOutlineGroups } from "react-icons/md";
import { FaArrowTrendUp } from "react-icons/fa6";
import { ResponsiveContainer, BarChart, YAxis, XAxis, Tooltip, Bar, CartesianGrid, Line, LineChart, AreaChart, Area } from 'recharts';
import React, { useEffect, useState } from "react";
import { supabase } from "../supabase";
import { useSelector } from "react-redux";



function Dashboard() {
  const [users, setUsers] = useState([]);
  const [trips, setTrips] = useState([]);
  const [activities, setActivities] = useState([]);
  const [userGrowthData, setUserGrowthData] = useState([]);
  const [tripData, setTripData] = useState([]);
  const [admin, setAdmin] = useState(null);
  const [popularPlaces, setPopularPlaces] = useState([]);


  const { user } = useSelector((state) => state.home)
  // alert (user.full_name )
  const [travelerGroups, setTravelerGroups] = useState(0);
  // const [popularPlaces, setPopularPlaces] = useState(0);

  const [userChange, setUserChange] = useState("0%");
  const [tripChange, setTripChange] = useState("0%");
  const [groupChange, setGroupChange] = useState("0%");
  const [placeChange, setPlaceChange] = useState("0%");

  const getTimeAgo = (date) => {

    if (!date) return "";

    const seconds = Math.floor(
      (new Date() - new Date(date)) / 1000
    );


    if (seconds < 60) {
      return `${seconds} sec ago`;
    }


    const minutes = Math.floor(seconds / 60);

    if (minutes < 60) {
      return `${minutes} min ago`;
    }


    const hours = Math.floor(minutes / 60);

    if (hours < 24) {
      return `${hours} hr ago`;
    }


    const days = Math.floor(hours / 24);

    return `${days} days ago`;

  };

  const calculateMonthlyChange = (data, dateField) => {
    const now = new Date();

    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const previousMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const previousYear = currentMonth === 0 ? currentYear - 1 : currentYear;

    let current = 0;
    let previous = 0;

    data.forEach((item) => {
      if (!item[dateField]) return;

      const date = new Date(item[dateField]);

      if (
        date.getMonth() === currentMonth &&
        date.getFullYear() === currentYear
      ) {
        current++;
      }

      if (
        date.getMonth() === previousMonth &&
        date.getFullYear() === previousYear
      ) {
        previous++;
      }
    });

    if (previous === 0) {
      return current > 0 ? "+100%" : "0%";
    }

    const percent = (((current - previous) / previous) * 100).toFixed(1);

    return `${percent >= 0 ? "+" : ""}${percent}%`;
  };


  const fetchUsers = async () => {

    const { data, error } = await supabase.functions.invoke(
      "getUsers",
      {
        method: "GET",
      }
    );

    if (error) {
      console.log(error);
      return;
    }

    const userList = data.users || [];

    console.log("Users List:", userList);

    setUsers(userList);
    setUserChange(
      calculateMonthlyChange(userList, "created_at")
    );

    prepareUserChart(userList);
  };
  const fetchTrips = async () => {

    const { data, error } = await supabase
      .from("trip")
      .select("*");

    console.log("DATA:", data);
    console.log("ERROR:", error);

    if (error) {
      return;
    }

    setTrips(data);
    // setTripChange(
    //   calculateMonthlyChange(data, "create_at")
    // );
    prepareTripChart(data);

  };
  const fetchActiveTrips = async () => {

    const { data, count, error } = await supabase
      .from("trip")
      .select("*", { count: "exact" })
      .eq("trip_status", "active");

    console.log("DATA:", data);
    console.log("ERROR:", error);

    if (error) {
      return;
    }

    // setTrips(data);
    setTripChange(
      count
    );
    prepareTripChart(data);

  };
  // const fetchTravelerGroups = async () => {

  //   const { count, error } = await supabase
  //     .from("groups")
  //     .select("*", { count: "exact" });

  //   // alert(count )


  //   if (error) {
  //     console.log(error);
  //     return;
  //   }

  //   setTravelerGroups(count || 0);
  // };

  const fetchTravelerGroups = async () => {

    const { data, error } = await supabase
      .from("groups")
      .select("*");

    if (error) {
      console.log(error);
      return;
    }

    setTravelerGroups(data.length);

    setGroupChange(
      calculateMonthlyChange(data, "created_at")
    );

  };

  const fetchPopularPlaces = async () => {

    const { data, error } = await supabase
      .from("popular_places")
      .select("*");


    if (error) {
      console.log("POPULAR PLACES ERROR:", error);
      return;
    }


    console.log("POPULAR PLACES:", data);

    setPopularPlaces(data);
    setPlaceChange(
      calculateMonthlyChange(data, "created_at")
    );

  };
  const getAdmin = async () => {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error) {
      console.log(error);
      return;
    }

    setAdmin(user);
  };

  const prepareUserChart = (users) => {

    const months = [
      "Jan", "Feb", "Mar", "Apr",
      "May", "Jun", "Jul", "Aug",
      "Sep", "Oct", "Nov", "Dec"
    ];

    const chart = months.map(month => ({
      name: month,
      users: 0
    }));

    users.forEach(user => {

      const date = new Date(user.created_at);

      chart[date.getMonth()].users++;

    });

    setUserGrowthData(chart);
  };
  const prepareTripChart = (trips) => {

    const months = [
      "Jan", "Feb", "Mar", "Apr",
      "May", "Jun", "Jul", "Aug",
      "Sep", "Oct", "Nov", "Dec"
    ];

    const chart = months.map(month => ({
      name: month,
      trips: 0
    }));

    trips.forEach(trip => {

      const date = new Date(trip.created_at);

      chart[date.getMonth()].trips++;

    });

    setTripData(chart);
  };


  // const dashboardStats = [
  //   {
  //     title: 'Total Users',
  //     value: users.length,
  //     change: '+12.5% from last month',
  //     icon: LuUsersRound,
  //   },
  //   {
  //     title: 'Active Trips',
  //     value: trips.length,
  //     change: '+8 new this week',
  //     icon: MdCardTravel,
  //   },
  //   {
  //     title: 'Travel Groups',
  //     value: travelerGroups,
  //     change: '+3.2% from last month',
  //     icon: MdOutlineGroups,

  //   },
  //   {
  //     title: 'Popular Places',
  //     value: popularPlaces.length,
  //     change: '+5 added this month',
  //     icon: FaArrowTrendUp,
  //   },
  // ]

  const dashboardStats = [
    {
      title: "Total Users",
      value: users.length,
      change: `${userChange} from last month`,
      icon: LuUsersRound,
    },
    {
      title: "Active Trips",
      value: trips.length,
      change: `${tripChange} from last month`,
      icon: MdCardTravel,
    },
    {
      title: "Travel Groups",
      value: travelerGroups,
      change: `${groupChange} from last month`,
      icon: MdOutlineGroups,
    },
    {
      title: "Popular Places",
      value: popularPlaces.length,
      change: `${placeChange} from last month`,
      icon: FaArrowTrendUp,
    },
  ];
  const fetchRecentActivities = async () => {

    let activityList = [];


    // Trips Activity

    const { data: trips } = await supabase
      .from("trip")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5);



    trips?.forEach((trip) => {

      activityList.push({
        initials: trip.user_name
          ? trip.user_name.slice(0, 2).toUpperCase()
          : "TR",

        name: trip.user_name || "User",

        action: `Created trip to ${trip.destinations ||
          trip.destination ||
          trip.trip_name ||
          "Unknown Place"
          }`,

        tag: "Trip",

        time: getTimeAgo(trip.created_at),

        created_at: trip.created_at
      });

    });



    // Groups Activity

    const { data: groups } = await supabase
      .from("groups")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5);



    groups?.forEach((group) => {

      activityList.push({

        initials: "GR",

        name: group.group_name,

        action: "Created a travel group",

        tag: "Group",

        time: getTimeAgo(group.created_at),
        created_at: group.created_at


      });

    });

    // const getTimeAgo = (date) => {

    //   if (!date) return "";

    //   const seconds = Math.floor(
    //     (new Date() - new Date(date)) / 1000
    //   );


    //   if (seconds < 60) {
    //     return `${seconds} sec ago`;
    //   }


    //   const minutes = Math.floor(seconds / 60);

    //   if (minutes < 60) {
    //     return `${minutes} min ago`;
    //   }


    //   const hours = Math.floor(minutes / 60);

    //   if (hours < 24) {
    //     return `${hours} hr ago`;
    //   }


    //   const days = Math.floor(hours / 24);

    //   return `${days} days ago`;

    // };



    // Expenses Activity

    const { data: expenses } = await supabase
      .from("Expense")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5);



    expenses?.forEach((expense) => {

      activityList.push({

        initials: "EX",
        name: expense.paid_by_name || expense.user_name || "Traveler",

        action: `Added expense of Rs ${expense.amount}`,

        tag: "Expense",

        time: getTimeAgo(expense.created_at),

        created_at: expense.created_at
      

      });

    });



    // Notifications Activity

    const { data: notifications } = await supabase
      .from("notification")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5);



    notifications?.forEach((notify) => {

      activityList.push({

        initials: "AL",

        name: "Safety System",

        action: notify.message,

        tag: "Alert",

        time: getTimeAgo(notify.created_at),
        created_at: notify.created_at


      });

    });



    // latest first

    activityList.sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at)
    );


    setActivities(activityList.slice(0, 5));


  };

  const tagStyle = {
    Trip: {
      background: "#dbeafe",
      color: "#1d4ed8",
      border: "1px solid #1d4ed8",
    },

    Group: {
      background: "#dcfce7",
      color: "#15803d",
      border: "1px solid #15803d",
    },

    Expense: {
      background: "#ffedd5",
      color: "#ea580c",
      border: "1px solid #ea580c",
    },

    Alert: {
      background: "#fee2e2",
      color: "#dc2626",
      border: "1px solid #dc2626",
    },


  }
  useEffect(() => {
    fetchUsers();
    fetchTrips();
    fetchTravelerGroups();
    fetchPopularPlaces();
    fetchRecentActivities();
    getAdmin();
    fetchActiveTrips()
  }, []);
  return (
    <div>
      <AdminHeader />
      <div style={{
        marginTop: "55px",
        paddingLeft: "20px",
        paddingRight: "20px",
        display: "flex",
        flexDirection: "column",
        gap: "10px"
      }}>
        <div style={{
          display: "flex",
          flexDirection: "column",
          paddingTop: "30px"
        }}>
          <p style={{ fontWeight: "600", fontSize: "24px", margin: "0px" }}> Dashboard</p>
          <p style={{ color: "gray", fontSize: "13px", }}> Overview of your travel management platform</p>
        </div>

        <div
          style={{
            display: "flex",
            gap: "20px"
          }}>
          {dashboardStats.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                style={{
                  background: "white",
                  padding: "20px",
                  display: "flex",
                  justifyContent: "space-between",
                  boxShadow: "0px 2px 10px rgba(0,0,0,0.1)",
                  borderRadius: "15px",
                  width: "100%"
                }}>

                {/* Left Side */}

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 5
                  }} >

                  <p style={{ color: "gray", margin: 0 }} > {item.title} </p>
                  <p style={{ fontWeight: "600", fontSize: "24px", margin: 0 }}>{item.value}</p>
                  <p style={{ fontSize: "13px", color: "rgb(66, 139, 66)", margin: 0 }}>{item.change}</p>
                </div>


                {/* Right Side Icon */}

                <div>

                  <Icon
                    style={{
                      background: "rgba(9, 48, 86, 0.1)",
                      color: "rgba(9, 48, 86, 0.8)",
                      padding: "10px",
                      width: "43px",
                      height: "43px",
                      borderRadius: "20%"
                    }} />
                </div>
              </div>
            );
          })}
        </div>
        <div
          style={{
            display: "flex",
            gap: "20px",
            width: "100%",
            alignItems: "stretch",
          }}>

          {/* Trips Overview */}

          <div
            style={{
              width: "100%",
              height: "300px",
              background: "white",
              padding: "20px",
              paddingBottom: "40px",
              color: "gray",
              fontSize: "13px",
              overflow: "hidden",
              borderRadius: "15px",
              boxShadow: "0px 2px 10px rgba(0,0,0,0.1)"
            }}>
            <h1 style={{ fontSize: "16px", marginBottom: "10px" }}> Trips Overview </h1>
            <ResponsiveContainer
              width="100%"
              height="100%">

              <BarChart data={tripData}>

                <CartesianGrid
                  vertical={false}
                  strokeDasharray="3" />

                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#999b9e" }} />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#999b9e" }} />

                <Tooltip
                  itemStyle={{ color: "#999b9e" }}
                  contentStyle={{ borderRadius: "8px" }} />

                <defs>

                  <linearGradient
                    id="tripGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1">

                    <stop
                      offset="0%"
                      stopColor="#114a83" />

                    <stop
                      offset="100%"
                      stopColor="#819dbb" />
                  </linearGradient>
                </defs>

                <Bar
                  dataKey="trips"
                  radius={[6, 6, 0, 0]}
                  fill="url(#tripGradient)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          {/* User Growth */}
          <div
            style={{
              width: "100%",
              height: "300px",
              background: "white",
              padding: "20px",
              paddingBottom: "40px",
              color: "gray",
              fontSize: "13px",
              borderRadius: "15px",
              boxShadow: "0px 2px 10px rgba(0,0,0,0.1)",
              border: "none"
            }}>
            <h1 style={{ fontSize: "16px", marginBottom: "10px", }}>User Growth</h1>
            <ResponsiveContainer
              width={"100%"}
              height={"100%"}>
              <AreaChart data={userGrowthData}>
                <CartesianGrid
                  vertical={false}
                  strokeDasharray="3" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#999b9e" }} />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#999b9e" }} />

                <Tooltip
                  itemStyle={{ color: "#999b9e" }}
                  contentStyle={{ borderRadius: "8px" }} />
                <defs>
                  <linearGradient
                    id="userGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1" >

                    <stop
                      offset="0%"
                      stopColor="#114a83"
                      stopOpacity={0.4} />

                    <stop
                      offset="100%"
                      stopColor="#819dbb"
                      stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  dataKey="users"
                  fill="url(#userGradient)"
                  type={"monotone"}
                  dot={{
                    r: 3,
                    fill: "#fff",
                  }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div
          style={{
            background: "white",
            padding: "20px",
            borderRadius: "15px",
            boxShadow: "0px 2px 10px rgba(0,0,0,0.1)",
            marginBottom: "30px",
          }}>

          <h1
            style={{
              fontSize: "16px",
              marginBottom: "10px",
              color: "gray",
            }}>
            Recent Activity
          </h1>

          <div>

            {activities.map((item, index) => (

              <div
                key={index}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  paddingTop: "8px",
                  paddingBottom: "8px",
                  paddingLeft: "15px",
                  paddingRight: "15px",
                  cursor: "pointer",
                  borderRadius: "10px",
                  transition: "0.2s"
                }}>

                {/* Left Side */}

                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    gap: "15px"
                  }}>

                  {/* Initials */}

                  <div
                    style={{
                      background: "rgba(9, 48, 86, 0.1)",
                      color: "rgba(9, 48, 86, 0.8)",
                      padding: "10px",
                      fontSize: "13px",
                      fontWeight: "500",
                      borderRadius: "30%"
                    }}>
                    {item.initials}
                  </div>


                  {/* Name + Action */}

                  <div>

                    <p
                      style={{
                        color: "#000",
                        fontWeight: "500",
                        fontSize: "14px",
                        margin: 0
                      }}>{item.name}</p>

                    <p
                      style={{
                        fontSize: "12px",
                        color: "gray",
                        margin: 0
                      }}>{item.action}</p>

                  </div>

                </div>


                {/* Right Side */}

                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    gap: "8px"
                  }}>

                  <p
                    style={{
                      borderRadius: "999px",
                      paddingLeft: "8px",
                      paddingRight: "8px",
                      fontSize: "10px",
                      margin: 0,
                      ...(tagStyle[item.tag] || {}),
                    }}>{item.tag}</p>

                  <p style={{
                    fontSize: "10px",
                    color: "gray",
                    margin: 0
                  }}>{item.time}</p>

                </div>

              </div>

            ))}

          </div>

        </div>

      </div>
    </div>

  )
}

export default Dashboard