import AdminHeader from '../components/AdminHeader'
import { CiSearch } from "react-icons/ci";
import React, { useEffect, useState } from "react";
import { supabase } from "../supabase";
// import { useState, useEffect } from "react";

function Expenses() {
  const [expensesData, setExpensesData] = useState([]);
  const [loading, setLoading] = useState(true);

  // const fetchExpenses = async () => {

  //   setLoading(true);

  //   const { data, error } = await supabase
  //     .from("Expense")
  //     .select(`*,
  //     trip:trip_id (
  //       trip_name
  //     ),
  //     payer:paid_by (
  //      email
  //     )
  //     `)
  //     .order("created_at", { ascending: false });

  //   console.log("EXPENSE DATA:", data);
  //   console.log("EXPENSE ERROR:", error);


  //   if (error) {
  //     console.log(error);
  //   }
  //   else {

  //     setExpensesData(data || []);
  //   }


  //   setLoading(false);

  // };


//   const fetchExpenses = async () => {

//   const { data, error } = await supabase
//     .from("Expense")
//     .select("*")
//     .order("created_at", { ascending: false });


//   console.log("EXPENSE DATA:", data);
//   console.log("EXPENSE ERROR:", error);


//   if(error){
//     console.log(error.message);
//     return;
//   }

//   setExpensesData(data || []);

// };

// const fetchExpenses = async () => {

//   const { data: expenses, error } = await supabase
//     .from("Expense")
//     .select("*")
//     .order("created_at", { ascending: false });


//   if(error){
//     console.log(error);
//     return;
//   }


//   // Trips get karo
//   const { data: trips } = await supabase
//     .from("trip")
//     .select("trip_id, trip_name");


//   // Users get karo
//   const { data: users } = await supabase
//     .from("users")
//     .select("id, full_name, email");


//   const finalData = expenses.map((expense)=>({

//     ...expense,

//     trip: trips?.find(
//       (trip)=> trip.trip_id === expense.trip_id
//     ),

//     payer: users?.find(
//       (user)=> user.id === expense.paid_by
//     )

//   }));


//   console.log("FINAL EXPENSE DATA:", finalData);


//   setExpensesData(finalData);

// };

// const fetchExpenses = async () => {

//   // Get Expenses
//   const { data: expenses, error } = await supabase
//     .from("Expense")
//     .select("*")
//     .order("created_at", { ascending:false });


//   if(error){
//     console.log(error);
//     return;
//   }


//   // Get Trips
//   const { data: trips } = await supabase
//     .from("trip")
//     .select("trip_id, trip_name");


//   // Get Users from auth metadata using Edge Function
//   const { data: usersData } = await supabase.functions.invoke(
//     "get-users"
//   );


//   console.log("USERS:", usersData);


//   const finalData = expenses.map((expense)=>{


//     const trip = trips?.find(
//       (t)=>t.trip_id === expense.trip_id
//     );


//     const user = usersData?.find(
//       (u)=>u.id === expense.paid_by
//     );


//     return {

//       ...expense,

//       trip: trip || null,

//       payer: user || null

//     };


//   });


//   console.log("FINAL EXPENSE DATA:",finalData);


//   setExpensesData(finalData);

// };
const fetchExpenses = async () => {


  // Expense data
  const { data: expenses, error } = await supabase
    .from("Expense")
    .select("*")
    .order("created_at", {ascending:false});


  if(error){
    console.log(error);
    return;
  }



  // Trip data
  const { data: trips } = await supabase
    .from("trip")
    .select("trip_id, trip_name");



//   // Users Edge Function (same as Dashboard)
//   const { data: usersResponse, error: userError } = await supabase.functions.invoke(
//   "getUsers"
// );

// console.log("USERS DATA:", usersResponse);
// console.log("USER ERROR:", userError);


//   // console.log("USERS DATA:", usersResponse);



//   const users = usersResponse?.users || usersResponse || [];



//   const finalData = expenses.map((expense)=>{


//     const trip = trips?.find(
//       t=>t.trip_id === expense.trip_id
//     );


//     const payer = users.find(
//       u=>u.id === expense.paid_by
//     );


//     return {

//       ...expense,

//       trip,

//       payer

//     };


//   });


//   console.log("FINAL:",finalData);

const { data: usersResponse, error: userError } =
await supabase.functions.invoke("getUsers");


console.log("USERS DATA:", usersResponse);


// const users = usersResponse || [];
const users = usersResponse?.users || [];


const finalData = expenses.map((expense)=>{

  const trip = trips?.find(
    (t)=> t.trip_id === expense.trip_id
  );


  const payer = users.find(
    (u)=> u.id === expense.paid_by
  );


  return {
    ...expense,
    trip,
    payer
  };

});


console.log("FINAL EXPENSE DATA:", finalData);




  setExpensesData(finalData);

};

  useEffect(() => {
    fetchExpenses();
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
        gap: "30px"
      }}>
        {/* Heading Section */}
        <div style={{
          paddingTop: "30px",
          display: "flex",
          alignItems: "center"
        }}>
          <div style={{
            display: "flex",
            flexDirection: "column"
          }}>
            <p style={{
              fontWeight: "600",
              fontSize: "24px",
              margin: "0",
              gap: "5px"
            }}>Expenses</p>
            <p style={{
              color: "gray",
              fontSize: "13px",
              marginTop: "3px"
            }}>Track Trip Expenses and Payments</p>
          </div>
        </div>
        {/* Main Card */}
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
            alignItems: "center"
          }}>
            <h1 style={{
              fontSize: "16px",
              marginBottom: "10px",
              color: "gray"
            }}>RECENT EXPENSES</h1>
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
                  }}>Description</th>
                  <th style={{ fontWeight: "600" }}>Trip</th>
                  <th style={{ fontWeight: "600" }}>User</th>
                  <th style={{ fontWeight: "600" }}>Category</th>
                  <th style={{ fontWeight: "600" }}>Amount</th>
                  <th style={{ fontWeight: "600" }}>Date</th>
                </tr>
              </thead>
              {/* Table Body */}
              <tbody>
                {expensesData.map((item, index) => (
                  <tr key={index} style={{
                    borderTop: "1px solid #f3f4f6"
                  }}>
                    {/* Description */}
                    <td style={{
                      color: "#4e4d4d",
                      fontWeight: "500",
                      paddingTop: "10px",
                      paddingBottom: "10px",
                      paddingLeft: "20px"
                    }}>{item.description}
                    </td>
                    {/* Trip */}
                    <td style={{ color: "gray" }}>
                      {item.trip?.trip_name || "No Trip"}
                    </td>
                    {/* User */}
                    <td style={{ color: "gray" }}>
                      {/* {item.payer?.full_name || "No User"} */}

                      {item.payer?.user_metadata?.full_name || "No User"}
                    </td>
                    {/* Category */}
                    <td>
                      <span style={{
                        fontSize: "12px",
                        paddingLeft: "5px",
                        paddingRight: "5px",
                        textAlign: "center",
                        borderRadius: "999px",
                        ...(item.category === "Accommodation" && {
                          color: "#4b5563",
                          background: "#f3f4f6",
                          border: "1px solid #d1d5db"
                        }),
                        ...(item.category === "Transport" && {
                          color: "#3b82f6",
                          background: "#dbeafe",
                          border: "1px solid #93c5fd"
                        }),
                        ...(item.category === "Food" && {
                          color: "#16a34a",
                          background: "#dcfce7",
                          border: "1px solid #86efac"
                        }),
                        ...(item.category === "Activity" && {
                          color: "#1c1917",
                          background: "#d6d3d1",
                          border: "1px solid #a8a29e"
                        }),
                        ...(item.category === "Insurance" && {
                          color: "#4b5563",
                          background: "#f3f4f6",
                          border: "1px solid #d1d5db"
                        })
                      }}>{item.category}
                      </span>
                    </td>
                    {/* Amount */}
                    <td style={{
                      color: "#4e4d4d",
                      fontWeight: "500"
                    }}> {item.amount}</td>

                    <td
                      style={{
                        color: "gray"
                      }}>
                      {new Date(item.created_at).toLocaleDateString()}
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Expenses