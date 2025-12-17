import React, {useEffect, useState} from "react";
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
    TitleTypoSx, truncatedDescriptionSx, TypoSx, truncatedNameSx, CardSx, ChipSx
} from "./AttractionPage.styles";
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

const AttractionPage = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const [open, setOpen] = useState(false);
    const [severity, setSeverity] = useState("")
    const [message, setMessage] = useState("");
    const handleCloseSnackbar = () => {
        setOpen(false);
    };

    const handleNavClick = (label) => {
        const routeMap = {
            "Obiective Turistice": "/",
            "Clasament": "/leaderboard"
        };

        const targetRoute = routeMap[label];
        if (targetRoute) {
            navigate(`${targetRoute}`);
        }
    };
    const handleNavLogin = () => {
        navigate('/login');
    };

    useEffect(() => {
        axios.get(`http://localhost:8080/auth/getObjectives`, {
            headers: {
                "content-type": "application/json"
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
        axios.get(`http://localhost:8080/auth/getCategories`, {
            headers: {
                "content-type": "application/json"
            }
        }).then((response) => {
            setCategories(response.data);
        }).catch(() => {
            setOpen(true);
            setSeverity("error");
            setMessage("Eroare la obținerea categoriilor.");

            setCategories([]);
        });
    }, []);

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

        await axios.post(`http://localhost:8080/auth/filterObjectives`, filterOptions, {
            headers: {
                "content-type": "application/json"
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
        navigate(`/viewDetailsAttraction`, { state: attraction });
    };

    return (
        <div className="attractionPage" style={DivStyle}>
            <Box sx={NavbarBoxSx}>
                {/* Left: Nume */}
                <Typography sx={LogoTextSx}>TravelPoints</Typography>
                {/* Center: Nav buttons */}
                <Box sx={NavbarCenterSx}>
                    {["Obiective Turistice", "Clasament"].map((label) => {
                        const routeMap = {
                            "Obiective Turistice": "/",
                            "Clasament": "/leaderboard"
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
                <Button sx={SignInButtonSx} onClick={handleNavLogin}>Autentifică-te</Button>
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

export default AttractionPage;