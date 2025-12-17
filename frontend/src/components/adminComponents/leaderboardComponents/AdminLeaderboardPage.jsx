import React, {useCallback, useEffect, useState} from "react";
import {useLocation, useNavigate} from "react-router-dom";
import {
    CenterBoxSx,
    DivStyle,
    DownBoxSx,
    LogoTextSx,
    NavbarBoxSx,
    NavbarCenterSx,
    NavButtonSx,
    SignInButtonSx,
    TableCellBodySx,
    TableCellBodyTypoSx,
    TableCellHeadTypoSx,
    TableContainerSx,
    TableHeadSx,
    TableRowSx,
    TitleTypoSx,
} from "./AdminLeaderboardPage.styles";
import {
    Avatar,
    Box,
    Button, Paper, Rating, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    Typography
} from "@mui/material";
import CustomizedSnackbars from "../../../commons/CustomizedSnackbars";
import { Client } from '@stomp/stompjs';
import Medal1 from "../../../commons/images/medal1.png";
import Medal2 from "../../../commons/images/medal2.png";
import Medal3 from "../../../commons/images/medal3.png";

const AdminLeaderboardPage = () => {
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

    const [leaderboard, setLeaderboard] = useState([]);

    useEffect(() => {
        const client = new Client({
            brokerURL: 'ws://localhost:8080/ws',
            reconnectDelay: 5000,
            onConnect: () => {
                console.log('Connected to STOMP server');

                client.subscribe('/topic/leaderboard', (message) => {
                    if (message.body) {
                        console.log('Received:', JSON.parse(message.body));
                        setLeaderboard(JSON.parse(message.body));
                    }
                });
            },
            onStompError: (frame) => {
                setOpen(true);
                setSeverity("error");
                setMessage("Eroare la conectarea la websocket.");

                console.error('Broker error:', frame.headers['message']);
                console.error('Details:', frame.body);
            }
        });

        client.activate();

        return () => {
            client.deactivate(); // Cleanup la dezactivare componentă
        };
    }, []);

    return (
        <div className="adminLeaderboardPage" style={DivStyle}>
            <Box sx={NavbarBoxSx}>
                {/* Left: Nume */}
                <Typography sx={LogoTextSx}>TravelPoints</Typography>
                {/* Center: Nav buttons */}
                <Box sx={NavbarCenterSx}>
                    {["Obiective Turistice", "Clasament", "Statistici"].map((label) => {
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
            <Box sx={CenterBoxSx}>
                <Typography sx={TitleTypoSx}>
                    🏆 Clasament obiective turistice
                </Typography>
                <Box sx={DownBoxSx}>
                    <TableContainer component={Paper} sx={TableContainerSx}>
                        <Table>
                            <TableHead sx={TableHeadSx}>
                                <TableRow>
                                    <TableCell sx={TableCellHeadTypoSx}>Loc</TableCell>
                                    <TableCell sx={TableCellHeadTypoSx}>Nume Obiectiv</TableCell>
                                    <TableCell sx={TableCellHeadTypoSx}>Rating</TableCell>
                                    <TableCell sx={TableCellHeadTypoSx}>Număr Review-uri</TableCell>
                                    <TableCell sx={TableCellHeadTypoSx}>Scor</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {leaderboard.map((item, index) => (
                                    <TableRow key={item.objectiveId} sx={TableRowSx}>
                                        <TableCell align="center">
                                            {index === 0 ? (
                                                <Avatar src={Medal1} alt="Locul 1" sx={TableCellBodySx} />
                                            ) : index === 1 ? (
                                                <Avatar src={Medal2} alt="Locul 2" sx={TableCellBodySx} />
                                            ) : index === 2 ? (
                                                <Avatar src={Medal3} alt="Locul 3" sx={TableCellBodySx} />
                                            ) : (
                                                <Typography sx={TableCellBodyTypoSx}>{index + 1}</Typography>
                                            )}
                                        </TableCell>
                                        <TableCell sx={TableCellBodyTypoSx}>{item.objectiveName}</TableCell>
                                        <TableCell align="center">
                                            <Rating
                                                name={`rating-${item.id}`}
                                                value={item.rating}
                                                precision={0.5}
                                                readOnly
                                                size="small"
                                                sx={{ mt: 1 }}
                                            />
                                        </TableCell>
                                        <TableCell sx={TableCellBodyTypoSx}>{item.reviewCount}</TableCell>
                                        <TableCell sx={TableCellBodyTypoSx}>{item.score.toFixed(2)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>
            </Box>
            <CustomizedSnackbars
                open={open}
                severity={severity}
                message={message}
                onClose={handleCloseSnackbar}
            />
        </div>
    );
}

export default AdminLeaderboardPage;