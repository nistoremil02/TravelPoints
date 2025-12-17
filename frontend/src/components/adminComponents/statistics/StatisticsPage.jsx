import {useLocation, useNavigate} from "react-router-dom";
import React, {useCallback, useEffect, useState} from "react";
import {
    CenterBoxSx2,
    DivStyle,
    LogoTextSx,
    NavbarBoxSx,
    NavbarCenterSx,
    NavButtonSx,
    SignInButtonSx,

} from "./StatisticsPage.styles";
import {
    Box,
    Button,
    Typography
} from "@mui/material";
import CustomizedSnackbars from "../../../commons/CustomizedSnackbars";
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,Bar,BarChart
} from 'recharts';

const StatisticsPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const userIdFromUrl = queryParams.get('id');
    const loggedInUserId = localStorage.getItem("adminId");

    const [open, setOpen] = useState(false);
    const [severity, setSeverity] = useState("")
    const [message, setMessage] = useState("");
    const handleCloseSnackbar = () => {
        setOpen(false);
    };

    const handleNavClick = (label) => {
        const routeMap = {
            "Obiective Turistice": "/admin",
            "Clasament": "/admin/leaderboard",
            "Statistici":"/admin/statistics"
        };

        const targetRoute = routeMap[label];
        if (targetRoute) {
            navigate(`${targetRoute}?id=${loggedInUserId}`, { state: location.state });
        }
    };
    const handleNavLogOut = useCallback(() => {
        localStorage.setItem('auth', 'false');
        localStorage.removeItem('adminId');
        localStorage.removeItem('token');
        navigate('/');
    }, [navigate]);
    useEffect(() => {
        // If the clientId in the URL doesn't match the logged-in clientId, log out
        if (!loggedInUserId || userIdFromUrl !== loggedInUserId) {
            handleNavLogOut();
        }
    }, [userIdFromUrl, loggedInUserId, handleNavLogOut]);

    const [dailyStartDate, setDailyStartDate] = useState('');
    const [dailyData, setDailyData] = useState([]);

    const [annualStartYear, setAnnualStartYear] = useState('');
    const [annualData, setAnnualData] = useState([]);

    const romanianMonths = {
        1: "Ianuarie",
        2: "Februarie",
        3: "Martie",
        4: "Aprilie",
        5: "Mai",
        6: "Iunie",
        7: "Iulie",
        8: "August",
        9: "Septembrie",
        10: "Octombrie",
        11: "Noiembrie",
        12: "Decembrie"
    };

    const fetchDailyStats = async () => {
        try {
            const response = await fetch(`http://localhost:8080/api/statistics/daily?start=${dailyStartDate}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            });
            const data = await response.json();
            setDailyData(data);
            if (!response.ok) {
                throw new Error(`Eroare: ${response.statusText}`);
            }
        } catch (err) {
            setMessage( "Eroare la preluarea datelor zilnice");
            setSeverity("error");
            setOpen(true);
        }
    };

    const fetchAnnualStats = async () => {
        try {
            const response = await fetch(`http://localhost:8080/api/statistics/annual?start=${annualStartYear}`,
                { method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }});
            const data = await response.json();
            setAnnualData(data);
            if (!response.ok) {
                throw new Error(`Eroare: ${response.statusText}`);
            }
        } catch (err) {
            setMessage("Eroare la preluarea datelor anuale");
            setSeverity("error");
            setOpen(true);
        }
    };

    const [StartDate, setStartDate] = useState('');
    const [EndDate, setEndDate] = useState('');
    const [Data, setData] = useState([]);

    const fetchTopVisited = async () => {
        try {
            const response = await fetch(`http://localhost:8080/api/statistics/attractions?startDate=${StartDate}&endDate=${EndDate}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            });
            const data = await response.json();
            setData(data);
            if (!response.ok) {
                throw new Error(`Eroare: ${response.statusText}`);
            }
        } catch (err) {
            setMessage( "Eroare la preluarea datelor pentru cele mai cautate atractii.");
            setSeverity("error");
            setOpen(true);
        }
    };


    return (
        <div className="adminAttractionPage" style={DivStyle}>
            <Box sx={NavbarBoxSx}>
                {/* Left: Nume */}
                <Typography sx={LogoTextSx}>TravelPoints</Typography>
                {/* Center: Nav buttons */}
                <Box sx={NavbarCenterSx}>
                    {["Obiective Turistice", "Clasament","Statistici"].map((label) => {
                        const routeMap = {
                            "Obiective Turistice": "/admin",
                            "Clasament": "/admin/leaderboard",
                            "Statistici":"/admin/statistics"
                        };

                        const route = routeMap[label];
                        const isActive = location.pathname === route;

                        return (
                            <Button
                                key={label}
                                sx={{
                                    ...NavButtonSx,
                                    ...(isActive && { background: "#3E3F5B" })
                                }}
                                onClick={() => handleNavClick(label)}
                            >
                                {label}
                            </Button>
                        );
                    })}
                </Box>
                {/* Right: Sign In */}
                <Button sx={SignInButtonSx} onClick={handleNavLogOut}>Deconectează-te</Button>
            </Box>
            <div style={CenterBoxSx2}>

                {/* ZILNIC */}
                <div style={{ padding: '20px' }}>
                    <Typography variant="h5" sx={{ marginBottom: 2, color: '#3E3F5B' }}>
                        Statistici zilnice
                    </Typography>
                    <input
                        type="date"
                        value={dailyStartDate}
                        onChange={(e) => setDailyStartDate(e.target.value)}
                        style={{ marginRight: 10 }}
                    />
                    <Button
                        onClick={fetchDailyStats}
                        sx={{ backgroundColor: '#3E3F5B', color: 'white', marginBottom: 3, "&:hover": { backgroundColor: "#2e2f48" } }}
                    >
                        Generează grafic
                    </Button>
                    <Box sx={{ backgroundColor: '#F6F1DE', padding: 2, borderRadius: 2, width: '100%', overflowX: 'auto' }}>
                        <Box sx={{ width: '1200px', height: '500px' }}>
                            <LineChart data={dailyData} width={1200} height={500}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="hour" />
                                <YAxis domain={['dataMin', 'dataMax']} />
                                <Tooltip />
                                <Line type="monotone" dataKey="visits" stroke="#3E3F5B" />
                            </LineChart>
                        </Box>
                    </Box>
                </div>

                {/* ANUAL */}
                <div style={{ padding: '20px' }}>
                    <Typography variant="h5" sx={{ marginBottom: 2, color: '#3E3F5B' }}>
                        Statistici anuale
                    </Typography>
                    <input
                        type="number"
                        value={annualStartYear}
                        onChange={(e) => setAnnualStartYear(e.target.value)}
                        placeholder="An început"
                        style={{ marginRight: 10 }}
                    />
                    <Button
                        onClick={fetchAnnualStats}
                        sx={{ backgroundColor: '#3E3F5B', color: 'white', marginBottom: 3, "&:hover": { backgroundColor: "#2e2f48" } }}
                    >
                        Generează grafic
                    </Button>
                    <Box sx={{ backgroundColor: '#F6F1DE', padding: 2, borderRadius: 2, width: '100%', overflowX: 'auto' }}>
                        <Box sx={{ width: '1200px', height: '500px' }}>
                            <LineChart data={annualData} width={1200} height={500}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis
                                    dataKey="month"
                                    tickFormatter={(month) => romanianMonths[month]}
                                />
                                <YAxis domain={['dataMin', 'dataMax']} />
                                <Tooltip labelFormatter={(month) => `Luna: ${romanianMonths[month]}`} />
                                <Line type="monotone" dataKey="visits" stroke="#3E3F5B" />
                            </LineChart>
                        </Box>
                    </Box>

                </div>

                {/* MOST VISITED */}

                <div style={{padding: '20px'}}>
                    <Typography variant="h5" sx={{marginBottom: 2, color: '#3E3F5B'}}>
                        Cele mai vizitate atracții: statistici
                    </Typography>

                    <input
                        type="date"
                        value={StartDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        style={{marginRight: 10}}
                    />
                    <input
                        type="date"
                        value={EndDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        style={{marginRight: 10}}
                    />
                    <Button
                        onClick={fetchTopVisited}
                        sx={{
                            backgroundColor: '#3E3F5B',
                            color: 'white',
                            marginBottom: 3,
                            "&:hover": {backgroundColor: "#2e2f48"}
                        }}
                    >
                        Generează grafic
                    </Button>

                    <Box sx={{
                        backgroundColor: '#F6F1DE',
                        padding: 2,
                        borderRadius: 2,
                        width: '100%',
                        overflowX: 'auto'
                    }}>
                        <Box sx={{width: '1200px', height: '500px'}}>
                            <BarChart data={Data} width={1200} height={500}>
                                <CartesianGrid strokeDasharray="3 3"/>
                                <XAxis dataKey="objectiveName"
                                       interval={0}
                                       angle={-25}
                                       textAnchor="end"
                                       height={80}
                                />
                                <YAxis/>
                                <Tooltip/>
                                <Bar dataKey="visits" fill="#3E3F5B" />
                            </BarChart>
                        </Box>
                    </Box>
                </div>


            </div>
            <CustomizedSnackbars
                open={open}
                severity={severity}
                message={message}
                onClose={handleCloseSnackbar}
            />
        </div>
    );


}

export default StatisticsPage;