import React, {useCallback, useEffect, useState} from "react";
import {useLocation, useNavigate} from "react-router-dom";
import {
    ButtonSx, CardContentBoxSx,
    CenterBoxSx,
    DivStyle, DownBoxSx, FilterTypoSx,
    LeftBoxSx,
    LogoTextSx, MenuItemSx,
    NavbarBoxSx,
    NavbarCenterSx,
    NavButtonSx, NoAttractionTypoSx, OutlinedInputSx, RightBoxSx, SearchBoxSx, SearchInputSx,
    SignInButtonSx,
    TitleTypoSx, truncatedDescriptionSx, TypoSx, truncatedNameSx, FavoriteBoxSx, CardSx, ChipSx
} from "./TouristAttractionPage.styles";
import {
    Box,
    Button, Card, CardActions, CardContent, CardMedia, Chip,
    FormControl,
    InputBase,
    InputLabel,
    MenuItem,
    OutlinedInput, Rating,
    Select,
    Typography, useTheme
} from "@mui/material";
import CustomizedSnackbars from "../../../commons/CustomizedSnackbars";
import axios from "axios";
import FavoriteIcon from '@mui/icons-material/Favorite';
import { Client } from '@stomp/stompjs';

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
    PaperProps: {
        style: {
            maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
            width: 250,
        },
    },
};

function getStyles(c, category, theme) {
    return {
        fontWeight: category.includes(c)
            ? theme.typography.fontWeightMedium
            : theme.typography.fontWeightRegular,
    };
}

const TouristAttractionPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const userIdFromUrl = queryParams.get('id');
    const loggedInUserId = localStorage.getItem("touristId");

    const [open, setOpen] = useState(false);
    const [severity, setSeverity] = useState("")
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

    useEffect(() => {
        axios.get(`http://localhost:8080/objective/getObjectives/tourist/${location.state.id}`, {
            headers: {
                "content-type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`
            }
        }).then((response) => {
            setAttraction(response.data);
            setFilteredAttractions(response.data);
        }).catch(() => {
            setOpen(true);
            setSeverity("error");
            setMessage("Eroare la obținerea obiectivelor turistice.");

            setAttraction([]);
            setFilteredAttractions([]);
        });
        axios.get(`http://localhost:8080/objective/getCategories`, {
            headers: {
                "content-type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`
            }
        }).then((response) => {
            setCategories(response.data);
        }).catch(() => {
            setOpen(true);
            setSeverity("error");
            setMessage("Eroare la obținerea categoriilor.");

            setCategories([]);
        });
    }, [location.state]);

    const [nameSearchValue, setNameSearchValue] = useState("");
    const [locationSearchValue, setLocationSearchValue] = useState("");

    const [attractions, setAttraction] = useState([]);
    const [filteredAttractions, setFilteredAttractions] = useState([]);
    const [categories, setCategories] = useState([]);
    const theme = useTheme();

    const [category, setCategory] = useState("");

    const handleFilter = async () => {
        const filterOptions = {
            name: nameSearchValue,
            category: category,
            location: locationSearchValue
        }

        await axios.post(`http://localhost:8080/objective/filterObjectives`, filterOptions, {
            headers: {
                "content-type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`
            }
        }).then((response) => {
            setFilteredAttractions(response.data);
        }).catch(() => {
            setOpen(true);
            setSeverity("error");
            setMessage("Eroare la filtrarea obiectivelor turistice.");

            setFilteredAttractions(attractions);
        });
    };

    const handleResetFilter = () => {
        setNameSearchValue("");
        setCategory("");
        setLocationSearchValue("");
        setFilteredAttractions(attractions);
    };

    const handleViewDetails = (attraction) => {
        const stateData = {
            person: location.state,
            attraction: attraction
        }
        navigate(`/tourist/viewDetailsAttraction?id=${loggedInUserId}`, { state: stateData });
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
        <div className="touristAttractionPage" style={DivStyle}>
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
                    Obiective turistice
                </Typography>
                <Box sx={DownBoxSx}>
                    <Box sx={LeftBoxSx}>
                        <Typography sx={FilterTypoSx}>
                            Filtrează după:
                        </Typography>
                        <Typography sx={TypoSx}>
                            Nume:
                        </Typography>
                        <Box sx={SearchBoxSx}>
                            <InputBase
                                placeholder="Căutare după nume"
                                value={nameSearchValue}
                                onChange={(e) => setNameSearchValue(e.target.value)}
                                sx={SearchInputSx}
                            />
                        </Box>
                        <Typography sx={{...TypoSx, mt: "10px", mb: "5px" }}>
                            Categorie:
                        </Typography>
                        <FormControl sx={{ width: "100%", borderRadius: "10px" }}>
                            <InputLabel
                                id="demo-multiple-category-label"
                                sx={{
                                    color: category.length === 0 ? "#3E3F5B" : "#3E3F5B",
                                    "&.Mui-focused": {
                                        color: "#3E3F5B"
                                    }
                                }}
                            >
                                Alege o categorie
                            </InputLabel>
                            <Select
                                labelId="demo-multiple-category-label"
                                id="demo-multiple-category"
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                input={
                                    <OutlinedInput
                                        label="Categorie"
                                        sx={{
                                            ...OutlinedInputSx,
                                            color: category.length === 0 ? "#3E3F5B" : "#3E3F5B"
                                        }}
                                    />
                                }
                                MenuProps={MenuProps}
                                variant="outlined"
                            >
                                {categories.map((c) => (
                                    <MenuItem
                                        key={c}
                                        value={c}
                                        style={getStyles(c, category, theme)}
                                        sx={MenuItemSx}
                                    >
                                        {c}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                        <Typography sx={{...TypoSx, mt: "10px" }}>
                            Locație:
                        </Typography>
                        <Box sx={SearchBoxSx}>
                            <InputBase
                                placeholder="Căutare după locație"
                                value={locationSearchValue}
                                onChange={(e) => setLocationSearchValue(e.target.value)}
                                sx={SearchInputSx}
                            />
                        </Box>
                        <Button sx={{...ButtonSx, mt: "20px"}} onClick={handleFilter}>Filtrează</Button>
                        <Button sx={{...ButtonSx, mt: "20px"}} onClick={handleResetFilter}>Resetează filtrele</Button>
                    </Box>
                    <Box sx={RightBoxSx}>
                        {filteredAttractions.length === 0 ? (
                            <Typography sx={NoAttractionTypoSx}>
                                Nu există atracții turistice.
                            </Typography>
                        ) : (
                            filteredAttractions.map((attraction) => (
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

export default TouristAttractionPage;