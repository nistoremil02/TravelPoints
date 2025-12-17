import React, {useCallback, useEffect, useState} from 'react';
import { useLocation, useNavigate } from "react-router-dom";
import CustomizedSnackbars from "../../../commons/CustomizedSnackbars";
import axios from "axios";
import {
    Box,
    Button, Card, CardActions, CardContent, CardMedia, Chip,
    InputBase, Rating,
    Typography
} from "@mui/material";
import {
    DivStyle,
    LogoTextSx,
    NavbarBoxSx,
    NavbarCenterSx,
    NavButtonSx, SignInButtonSx, ButtonSx, CenterBoxSx,
    DownBoxSx, LeftBoxSx, TitleTypoSx, RightBoxSx, SearchBoxSx, SearchInputSx, FavoriteBoxSx,
    TypoSx, CardContentBoxSx, truncatedDescriptionSx, truncatedNameSx, CardSx, ChipSx, NoAttractionTypoSx
} from "./NearbyTouristAttractions.styles";
import {Client} from "@stomp/stompjs";
import FavoriteIcon from "@mui/icons-material/Favorite";

const NearbyTouristAttractions = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const userIdFromUrl = queryParams.get('id');
    const loggedInUserId = localStorage.getItem('touristId');

    const [open, setOpen] = useState(false);
    const [severity, setSeverity] = useState("");
    const [message, setMessage] = useState("");
    const handleCloseSnackbar = () => {
        setOpen(false);
    };

    const handleNavClick = (label) => {
        const routeMap = {
            "Obiective Turistice": "/tourist",
            "Clasament": "/tourist/leaderboard",
            "Favorite": "/tourist/wishlist",
            "Notificări": "/tourist/notifications",
            "Obiective din apropiere": "/tourist/nearbyAttractions"
        };

        const targetRoute = routeMap[label];
        if (targetRoute) {
            navigate(`${targetRoute}?id=${loggedInUserId}`, { state: location.state });
        }
    };
    const handleNavLogOut = useCallback(() => {
        localStorage.setItem('auth', 'false');
        localStorage.removeItem('touristId');
        localStorage.removeItem('token');
        navigate('/');
    }, [navigate]);
    useEffect(() => {
        // If the clientId in the URL doesn't match the logged-in clientId, log out
        if (!loggedInUserId || userIdFromUrl !== loggedInUserId) {
            handleNavLogOut();
        }
    }, [userIdFromUrl, loggedInUserId, handleNavLogOut]);

    const handleViewDetails = (attraction) => {
        const stateData = {
            person: location.state,
            attraction: attraction
        }
        navigate(`/tourist/viewDetailsAttraction?id=${loggedInUserId}`, { state: stateData });
    };


    const [geoLocation, setGeoLocation] = useState({ city: "" });
    const [closeAttractions, setCloseAttractions] = useState([]);

    const handleGPSCall = async () => {
        try {
            const res = await axios.get("http://ip-api.com/json");
            if (res.status === 200) {
                const { city } = res.data;

                setGeoLocation({ city });
                setTimeout(() => {
                    alert("Locația ta este: " + city);
                }, 100);
            }
        } catch (error) {
            console.error("Eroare la obținerea locației:", error);
        }
    };



    const fetchClosestAttractions = async () => {
        try {
            const response = await axios.get(`http://localhost:8080/objective/closestAttractions`, {
                params: {
                    location:geoLocation.city,
                    userId:loggedInUserId
                },
                headers: {
                    "content-type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            });
            setCloseAttractions(response.data);
        } catch (error) {
            setOpen(true);
            setSeverity("error");
            setMessage("Eroare la încărcarea attractiilor ", error.message);
        }
    };



    useEffect(() => {
        const client2 = new Client({
            brokerURL: 'ws://localhost:8080/ws',
            reconnectDelay: 5000,
            onConnect: () => {
                console.log('Connected to STOMP server 2');

                client2.subscribe('/topic/notification/' + loggedInUserId, (message) => {
                    if (message.body) {
                        console.log('Received notification:', JSON.parse(message.body));
                        const newNotif = JSON.parse(message.body);

                        // Preluăm notificările existente din localStorage (sau listă goală)
                        const existingNotifs = JSON.parse(localStorage.getItem("notifications")) || [];

                        // Adăugăm noua notificare
                        const updatedNotifs = [...existingNotifs, newNotif];

                        // Salvăm notificările actualizate și setăm indicatorul de notificare nouă
                        localStorage.setItem("notifications", JSON.stringify(updatedNotifs));
                        localStorage.setItem("newNotification", "true");
                        setHasNewNotification(localStorage.getItem("newNotification") === "true");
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

        client2.activate();

        return () => {
            client2.deactivate(); // Cleanup la dezactivare componentă
        };
    }, [loggedInUserId]);

    const [hasNewNotification, setHasNewNotification] = useState(localStorage.getItem("newNotification") === "true");

    return (
        <div className="nearbyTouristAttractions" style={DivStyle}>
            <Box sx={NavbarBoxSx}>
                {/* Left: Nume */}
                <Typography sx={LogoTextSx}>TravelPoints</Typography>
                {/* Center: Nav buttons */}
                <Box sx={NavbarCenterSx}>
                    {["Obiective Turistice", "Clasament", "Favorite", "Notificări", "Obiective din apropiere"].map((label) => {
                        const routeMap = {
                            "Obiective Turistice": "/tourist",
                            "Clasament": "/tourist/leaderboard",
                            "Favorite": "/tourist/wishlist",
                            "Notificări": "/tourist/notifications",
                            "Obiective din apropiere": "/tourist/nearbyAttractions"
                        };

                        const route = routeMap[label];
                        const isActive = location.pathname === route;

                        const isNotification = label === "Notificări";
                        const showDot = isNotification && hasNewNotification;

                        return (
                            <Button
                                key={label}
                                sx={{
                                    ...NavButtonSx,
                                    ...(isActive && { background: "#3E3F5B" }),
                                    position: "relative"
                                }}
                                onClick={() => handleNavClick(label)}
                            >
                                {label}
                                {showDot && (
                                    <Box
                                        sx={{
                                            position: "absolute",
                                            top: 0,
                                            right: 0,
                                            width: 10,
                                            height: 10,
                                            backgroundColor: "red",
                                            borderRadius: "50%"
                                        }}
                                    />
                                )}
                            </Button>
                        );
                    })}
                </Box>
                {/* Right: Sign In */}
                <Button sx={SignInButtonSx} onClick={handleNavLogOut}>Deconectează-te</Button>
            </Box>
            <Box sx={CenterBoxSx}>
                <Typography sx={TitleTypoSx}>
                    Obiective turistice din apropiere
                </Typography>
                <Box sx={DownBoxSx}>
                    <Box sx={LeftBoxSx}>
                        <Typography sx={{...TypoSx, mt: "10px" }}>
                            Locație:
                        </Typography>
                        <Box sx={SearchBoxSx}>
                            <InputBase
                                placeholder="Introdu locatia manual"
                                value={geoLocation.city}
                                onChange={(e) => setGeoLocation({ city: e.target.value })}
                                sx={SearchInputSx}
                            />
                        </Box>
                        <Button sx={{...ButtonSx, mt: "20px"}} onClick={handleGPSCall}>Foloseste GPS</Button>
                        <Button sx={{...ButtonSx, mt: "20px"}} onClick={fetchClosestAttractions}>Arata atractiile</Button>
                    </Box>
                    <Box sx={RightBoxSx}>
                        {closeAttractions.length === 0 ? (
                            <Typography sx={NoAttractionTypoSx}>
                                Nu există atracții turistice.
                            </Typography>
                        ) : (
                            closeAttractions.map((attraction) => (
                                <Card key={attraction.id} sx={CardSx}>
                                    {attraction.hasOffer && (
                                        <Chip label="Are ofertă" color="error" size="small" sx={ChipSx} />
                                    )}
                                    <CardMedia
                                        component="img"
                                        height="140"
                                        image={`data:image/jpeg;base64,${attraction.photo}`}
                                        alt={attraction.name}
                                    />
                                    <Box sx={{ ...FavoriteBoxSx, background: attraction.favorite ? '#f44336' : '#e0e0e0'}}>
                                        <FavoriteIcon sx={{ color: '#FFFFFF' }} />
                                    </Box>
                                    <CardContent>
                                        <Typography gutterBottom variant="h5" component="div" sx={truncatedNameSx}>
                                            {attraction.name}
                                        </Typography>
                                        <Typography variant="body2" sx={truncatedDescriptionSx}>
                                            {attraction.description}
                                        </Typography>
                                        <Rating
                                            name={`rating-${attraction.id}`}
                                            value={attraction.rating}
                                            precision={0.5}
                                            readOnly
                                            size="small"
                                            sx={{ mt: 1 }}
                                        />
                                    </CardContent>
                                    <CardActions sx={CardContentBoxSx}>
                                        <Button
                                            size="small"
                                            onClick={() => handleViewDetails(attraction)}
                                            sx={SignInButtonSx}
                                        >
                                            Vezi detalii
                                        </Button>
                                    </CardActions>
                                </Card>
                            ))
                        )}

                    </Box>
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

export default NearbyTouristAttractions;