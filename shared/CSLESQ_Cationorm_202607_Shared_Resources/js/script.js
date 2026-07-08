var url = location.href,
  projectprefix = "CSLSEQ_Cationorm_202607_",
  sessionData = {},
  storageKey = "session-data",
  storedSessionData;
var filename = url.split("/");
filename = filename[filename.length - 2];

var popup = $(".popup"),
  slide = $(".slide"),
  subslideclose = $(".subslides > .close"),
  subslides = $(".subslides"),
  opensubslide = $(".opensub"),
  // mainMenu = slide.find('.main-menu > li:not(.s,.r)'),
  controls = $(".notes"),
  overlay = $(".overlay"),
  overlay_content = $(".overlay .content"),
  video = overlay.find("video"),
  is_uiwebview = false,
  mailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;

var topLevelNavigation = [
    "CSLSEQ_Cationorm_202607_01-Landing-Page",
    "CSLSEQ_Cationorm_202607_02-DED-Landing-Page",
    "CSLSEQ_Cationorm_202607_03-MOA-Landing-Page",
    "CSLSEQ_Cationorm_202607_04-Efficacy-Landing-Page",
    "CSLSEQ_Cationorm_202607_05-Summary-Landing-Page",
    "CSLSEQ_Cationorm_202607_06-PBS-Landing-Page",
    "CSLSEQ_Cationorm_202607_07-PI",
  ],
  navigation = [
    "CSLSEQ_Cationorm_202607_01-Landing-Page",
    "CSLSEQ_Cationorm_202607_02-DED-Landing-Page",
    "CSLSEQ_Cationorm_202607_03-MOA-Landing-Page",
    "CSLSEQ_Cationorm_202607_04-Efficacy-Landing-Page",
    "CSLSEQ_Cationorm_202607_04-Efficacy-Eye-Dryness",
    "CSLSEQ_Cationorm_202607_04-Efficacy-Eye-Itching",
    "CSLSEQ_Cationorm_202607_05-Summary-Landing-Page",
    "CSLSEQ_Cationorm_202607_06-PBS-Landing-Page",
    "CSLSEQ_Cationorm_202607_07-PI",
  ],
  popups = [
    "CSLSEQ_Cationorm_202607_01-Landing-Page-Refs",
    "CSLSEQ_Cationorm_202607_02-Landing-Page-Refs",
    "CSLSEQ_Cationorm_202607_02-DED-Landing-Page-Refs",
    "CSLSEQ_Cationorm_202607_02-DED-Risk-Factors",
    "CSLSEQ_Cationorm_202607_02-DED-Cycle-Of-DED",
    "CSLSEQ_Cationorm_202607_03-MOA-Landing-Page-Refs",
    "CSLSEQ_Cationorm_202607_03-MOA-Positive-Charge",
    "CSLSEQ_Cationorm_202607_03-MOA-How-Cationorm-Works",
    "CSLSEQ_Cationorm_202607_04-Efficacy-Landing-Page-Refs",

    "CSLSEQ_Cationorm_202607_05-Summary-Landing-Page-Refs",
    "CSLSEQ_Cationorm_202607_06-PBS-Landing-Page-Refs",
    "CSLSEQ_Cationorm_202607_07-PI-Toolbox",
    "CSLSEQ_Cationorm_202607_07-PI-Composition",
    "CSLSEQ_Cationorm_202607_07-PI-Patient-Satisfaction",
    "CSLSEQ_Cationorm_202607_07-PI-Selected-Products",
    "CSLSEQ_Cationorm_202607_07-PI-Video",
    "CSLSEQ_Cationorm_202607_07-PI-Single",
  ],
  // for pages not in main navigation flow, override prev/next page
  navigationOverrides = {
    "CSLSEQ_Cationorm_202607_04-Efficacy-Corneal-Healing": {
      prev: "CSLSEQ_Cationorm_202607_04-Efficacy-Eye-Itching",
      next: "CSLSEQ_Cationorm_202607_05-Summary-Landing-Page",
    },
    "CSLSEQ_Cationorm_202607_06-PBS-Prescribing": {
      prev: "CSLSEQ_Cationorm_202607_06-PBS-Landing-Page",
      next: "CSLSEQ_Cationorm_202607_07-PI",
    },
    "CSLSEQ_Cationorm_202607_04-Efficacy-Eye-Dryness": {
      prev: "CSLSEQ_Cationorm_202607_04-Efficacy-Landing-Page",
      next: "CSLSEQ_Cationorm_202607_04-Efficacy-Eye-Itching",
    },
    "CSLSEQ_Cationorm_202607_04-Efficacy-Eye-Itching": {
      prev: "CSLSEQ_Cationorm_202607_04-Efficacy-Eye-Dryness",
      next: "CSLSEQ_Cationorm_202607_05-Summary-Landing-Page",
    },
    // "CSLSEQ_Cationorm_202607_08-Neffy-Intravail-Tech": {
    // 	prev: "CSLSEQ_Cationorm_202607_03-MOA-Landing-Page",
    // 	next: "CSLSEQ_Cationorm_202607_04-Efficacy-Landing-Page",
    // },
    // "CSLSEQ_Cationorm_202607_15-Efficacy-Oral-Food-Challenge": {
    // 	prev: "CSLSEQ_Cationorm_202607_04-Efficacy-Landing-Page",
    // 	next: "CSLSEQ_Cationorm_202607_18-Safety",
    // },
  },
  materials = [];

//close popup
overlay.find(".close").on("tap", function () {
  overlay_content.hasClass("video") ? video.get(0).pause() : null;
  overlay.removeClass("show");
});

//open subslide
opensubslide.on("tap", function () {
  subslides.addClass("show");
  slide.attr("class", "slide");
});

//close subslide
subslideclose.on("tap", function () {
  subslides.removeClass("show");
  slide.attr("class", "slide");
});

$("[data-subslide]").on("tap", function () {
  var sublidecontent = $(this).data("subslide");
  slide.attr("class", "slide " + sublidecontent);
});

/*NAVIGATION FUNCTIONS*/
function handleNavigation() {
  var mainMenuItems = slide.find(".main-menu > li:not(.s,.r)"),
    navBtns = $(".btn-nav");
  // remove prev button on home slide
  navigation.indexOf(filename) === 0 ? navBtns.remove() : null;
  // handle parent menu items
  $.each(slide.find(".main-menu .parent"), function (k, item) {
    const $this = $(this);
    const currentSlide = topLevelNavigation[$this.index()];
    const dataSlide = currentSlide.replace(projectprefix, "");
    $("<span />", {
      "data-slide": dataSlide,
      class: "menu-item",
    }).prependTo($this);
    // set current slide attr
    /*if (currentSlide === filename) {
			slide.attr("data-current-slide", dataSlide);
			 console.log(
				$(
					".main-menu .parent > .menu-item[data-slide='" +
						dataSlide +
						"']"
				),
				currentSlide
			);
		}*/

    //
  });
  controls.on("tap", function () {
    var $this = $(this),
      $classes = "content";
    if (!overlay.hasClass("show") && !$this.hasClass("disabled")) {
      //determine if references or study design page to be shown
      if ($this.hasClass("r")) {
        $classes += " ref";
      } else if ($this.hasClass("s")) {
        $classes += $this.hasClass("overflow") ? " study overflow" : " study";
      } else if ($this.hasClass("v")) {
        $classes += " video";
        video.get(0).play();
      }
      overlay_content.attr("class", $classes);
      // console.log($classes);
      //show popup
      overlay.addClass("show");
    }
  });
  //

  mainMenuItems.on("tap", function (e) {
    const $this = $(this);
    cleanNavHistory(true);
    if (
      !overlay.hasClass("show") &&
      !$this.hasClass("disabled") &&
      !$this.hasClass("parent")
    ) {
      var itemidx = mainMenuItems.index($this);
      // // Disable menu items for neffy, efficacy, how to use
      // if (itemidx === 2 || itemidx === 3 || itemidx === 6) {
      //   return false; // Prevent navigation
      // }
      itemidx > topLevelNavigation.length
        ? (itemidx -= topLevelNavigation.length)
        : null;
      if (
        topLevelNavigation[itemidx] != null &&
        topLevelNavigation[itemidx] !== filename
      ) {
        HealthyController.navigate(topLevelNavigation[itemidx], null);
      }
    }
  });
  // prev/next buttons
  // console.log(navigation);
  navBtns.on("tap", function (e) {
    e.stopImmediatePropagation();
    cleanNavHistory(true);
    // override
    const index = getNavigationIndex($(this).hasClass("next"));
    console.log(index);
    HealthyController.navigate(navigation[index], null);
  });
  // open sub menu
  slide.on("tap", ".main-menu .toggle", function (e) {
    e.stopImmediatePropagation();
    const $this = $(this);
    const parent = $this.parents("ul");
    $this.parents(".submenu-wrapper").toggleClass("active");
    // console.log(parent);
    if (parent.find(".active").length > 0) {
      parent.addClass("submenu-open");
    } else {
      parent.removeClass("submenu-open");
    }
    $this.next().slideToggle(300);
  });

  // sub menu options navigation to data slide
  $(".submenu-option[data-slide]").on("tap", function (e) {
    e.stopPropagation();
    const targetSlide = $(this).attr("data-slide");
    if (targetSlide) {
      HealthyController.navigate(targetSlide, null);
    }
  });

  // add class if current slide is popup
  if (popups.indexOf(filename) !== -1) {
    slide.addClass("mode-popup");
  }
  // disable ref
  if (filename.indexOf("_31-PI") !== -1) {
    slide.find(".ref").addClass("disabled");
  }
}

function getNavigationIndex(isNext) {
  const override = navigationOverrides[filename],
    totalSlides = navigation.length;
  index = navigation.indexOf(filename);
  if (isNext) {
    index = totalSlides === index + 1 ? 0 : index + 1;
    // console.log(index);
  } else {
    index = index < 1 ? index : index - 1;
  }
  if (!$.isEmptyObject(override)) {
    index = isNext
      ? $.isEmptyObject(override.next)
        ? index
        : navigation.indexOf(override.next)
      : $.isEmptyObject(override.prev)
        ? index
        : navigation.indexOf(override.prev);
    // console.log(index);
  }
  return index;
}
// HISTORY
function handleHistoryNav(isBackBtn = false) {
  const historyNavSlides = getSetNavHistory();
  if (!$.isEmptyObject(historyNavSlides)) {
    const currentHistorySlide = historyNavSlides.pop();
    console.log($.isEmptyObject(currentHistorySlide));
    if (isBackBtn && $.isEmptyObject(currentHistorySlide)) {
      HealthyController.removeStorage("navHistory");
    } else {
      // console.log(currentHistorySlide);
      getSetNavHistory(false, historyNavSlides, isBackBtn);
    }
    HealthyController.navigate(currentHistorySlide);
  }
}
function getSetNavHistory(get = true, historySlides = [], isBackBtn) {
  var prevNavHistory =
    JSON.parse(HealthyController.getStorage("navHistory")) || [];
  if (get) {
    return prevNavHistory;
  }
  if (prevNavHistory.indexOf(filename) == -1 && !isBackBtn) {
    prevNavHistory.push(filename);
  }
  // set history
  !$.isEmptyObject(historySlides) ? (prevNavHistory = historySlides) : null;

  HealthyController.setStorage("navHistory", JSON.stringify(prevNavHistory));
  // console.log(prevNavHistory);
}

const cleanNavHistory = (reset = false) => {
  const prevNavHistory = getSetNavHistory();
  if (
    reset ||
    (filename.toLocaleLowerCase().indexOf("-home") !== -1 &&
      filename.toLocaleLowerCase().indexOf("-refs") === -1)
  ) {
    HealthyController.removeStorage("navHistory");
  } else if (
    !$.isEmptyObject(prevNavHistory) &&
    prevNavHistory.indexOf(filename) !== -1
  ) {
    const _historySlides = prevNavHistory.filter((v) => v !== filename);
    HealthyController.setStorage("navHistory", JSON.stringify(_historySlides));
    // console.log(_historySlides);
  }
};
//

function goToSlide(btn, url, presentation) {
  var el = $(btn);
  el.on("tap", function () {
    if (!overlay.hasClass("show") && !$(btn).hasClass("disabled")) {
      HealthyController.navigate(url, presentation);
    }
  });
}

function getRefSlideUrl() {
  // sharing ref pages
  var sectionMatch = filename.match(/^CSLSEQ_Cationorm_202607_(\d{2})-/);
  var sectionMap = {
    "01": "01-Landing-Page-Refs",
    "02": "02-DED-Landing-Page-Refs",
    "03": "03-MOA-Landing-Page-Refs",
    "04": "04-Efficacy-Landing-Page-Refs",
    "05": "05-Summary-Landing-Page-Refs",
    "06": "06-PBS-Landing-Page-Refs",
  };

  if (sectionMatch && sectionMap[sectionMatch[1]]) {
    return sectionMap[sectionMatch[1]];
  }

  return filename.replace(projectprefix, "") + "-Refs";
}

slide.on("tap", "[data-slide]", function () {
  var $this = $(this),
    url = $this.data("slide");
  switch (url) {
    case "ref":
      url = getRefSlideUrl();
      break;
    case "study":
      url = "09-Advocate-Study";
      break;
  }

  $this.hasClass("return") || $this.parent().hasClass("secondary-nav")
    ? getSetNavHistory(false)
    : null;
  HealthyController.navigate(url);
});

/*slide.find('.slide-toggle').on('tap', function() {
    slide.toggleClass('bg-toggle');
})*/
// switch slide BGs
slide.find("[data-bg-toggle]").on("tap", function (e) {
  e.stopImmediatePropagation();
  let parent = $(this).parents(".slide"),
    bgImgId = $(this).data("bg-toggle"),
    bgName = "bg",
    currentBgStyle = parent.attr("style");

  if (currentBgStyle) {
    currentBgStyle.indexOf("bg-" + bgImgId) === -1
      ? (bgName = "bg-" + bgImgId)
      : null;
  } else if (parseInt(bgImgId) > 1) {
    bgName = `${bgName}-${bgImgId}`;
  }
  slide.attr("style", "background-image: url('./img/" + bgName + ".png')");
});

// save requested material
slide.on("tap", "[data-request]", function () {
  var $this = $(this),
    selectedMatrial = $this.data("request");
  $this.toggleClass("selected");
  if ($this.hasClass("selected")) {
    // save material
    HealthyController.setSessionData(selectedMatrial);
  } else {
    // remove material
    HealthyController.removeStoredMaterial(selectedMatrial);
  }
  handleRequestCount();
});

function goToSlideOpenSubslide(btn, url, subslideToShow) {
  $(btn).on("tap", function () {
    if (!$(this).hasClass("disabled")) {
      if (subslideToShow) {
        HealthyController.setStorage("subslide", subslideToShow);
      }
      getSetNavHistory(false);
      // HealthyController.setStorage('backRef', filename);
      HealthyController.navigate(url);
    }
  });
}

// append template markup //
function getFragment() {
  $.get("./shared/fragment.html", function (templates) {
    // Inject fragment at the end of the document.
    $("#fragment").append(templates);
    slide.prepend($("#template-navigation").html());
    //
    handleNavigation();
    cleanNavHistory();
    // handle back button
    const backRef = HealthyController.getStorage("backRef"),
      _historySlides = getSetNavHistory();
    // console.log(_historySlides);
    if (_historySlides && !$.isEmptyObject(_historySlides)) {
      // show back button
      $(".back").fadeIn(250);
      popups.indexOf(filename) === -1 ? slide.addClass("bk-mode") : null;
      slide.on("tap", ".back", function () {
        handleHistoryNav(true);
      });
    } else {
      popups.indexOf(filename) == -1 ? $(".back").addClass("disabled") : null;
    }
  });
}

// Video play button
$("body").on("tap", ".playVideoBtn", function () {
  overlay_content.addClass("video");
  overlay.addClass("show");
  overlay.find("video")[0].play();
});

// Slide navigation
slide.on("swipeleft swiperight", function (e) {
  if (
    !$(this).hasClass("disableSwipeNavigation") &&
    !$(this).hasClass("mode-popup") &&
    !$(e.target).hasClass("swiper-no-swiping", "btn")
  ) {
    // if (navigation.indexOf(filename) === -1) {
    // 	return;
    // }
    const index = getNavigationIndex(e.type === "swipeleft");
    HealthyController.navigate(navigation[index], null);
    cleanNavHistory(true);
  }
});

/* $(".pi").on('tap', function(){
    HealthyController.setStorage("backRef", filename);
}) */
var HealthyController = HealthyController || {};
HealthyController = {
  prefix:
    typeof projectprefix !== "undefined" && projectprefix != undefined
      ? projectprefix
      : "",
  //storage functions:
  getStorage: function (key) {
    var k = HealthyController.prefix + key;
    var ret = localStorage.getItem(k);
    return ret;
  },
  setStorage: function (key, value) {
    var k = HealthyController.prefix + key;
    localStorage.setItem(k, value);
  },
  removeStorage: function (key) {
    var k = HealthyController.prefix + key;
    localStorage.removeItem(k);
  },
  setSessionData: function (key, value = null, isMaterial = true) {
    console.log("store...", storedSessionData);
    if (isMaterial) {
      var storedMaterials = HealthyController.getStoredMaterials();
      // it's material and if first time
      if ($.isEmptyObject(storedMaterials)) {
        storedSessionData.materials = [key];
        HealthyController.saveSessionData(storedSessionData);
      } else if (storedMaterials.indexOf(key) === -1) {
        // new material
        console.log("New", storedSessionData);
        storedSessionData.materials.push(key);
        HealthyController.saveSessionData(storedSessionData);
      }
    } else if (value) {
      // key/value => Not material
      //  var item = {};
      //item[key] = value;
      storedSessionData.email = value;
      HealthyController.saveSessionData(storedSessionData);
    }
    // console.log(key, value);
    //console.log(storedMaterials);
  },
  saveSessionData: function (data) {
    HealthyController.setStorage(storageKey, JSON.stringify(data));
  },
  getSessionData: function () {
    return JSON.parse(HealthyController.getStorage(storageKey)) || {};
  },
  getStoredMaterials: function () {
    storedSessionData = HealthyController.getSessionData();
    return storedSessionData.materials || [];
  },
  removeStoredMaterial: function (key) {
    var materials = [...HealthyController.getStoredMaterials()];
    materials.splice(materials.indexOf(key), 1);
    storedSessionData.materials = materials;
    HealthyController.saveSessionData(storedSessionData);
  },
  navigate: function (url, presentation) {
    var targetUrl =
      typeof url === "string" && url.indexOf(projectprefix) === 0
        ? url
        : projectprefix + url;

    if (is_uiwebview) {
      if (presentation) {
        document.location =
          "veeva:gotoSlide(" + targetUrl + ".zip, " + presentation + ")";
      } else {
        document.location = "veeva:gotoSlide(" + targetUrl + ".zip)";
      }
    } else {
      document.location = "../" + targetUrl + "/index.html";
    }
  },
};
// persist material selection
var storedMaterials = HealthyController.getStoredMaterials(),
  requestCount = slide.find(".request-count i");
if (
  slide.find("[data-request]").length > 0 &&
  !$.isEmptyObject(storedMaterials)
) {
  $.each(storedMaterials, function (i, v) {
    slide.find("[data-request=" + v + "]").addClass("selected");
  });
  handleRequestCount();
}

function handleRequestCount() {
  storedMaterials = HealthyController.getStoredMaterials();
  if (storedMaterials.length > 0) {
    requestCount.text(storedMaterials.length);
    slide.find("[data-request]").hasClass("selected")
      ? requestCount.parent().fadeIn()
      : requestCount.parent().hide();
  } /* else {
        requestCount.parent().hide()
    } */
}

// console.log(storedMaterials);

function fillDiv(div, proportional) {
  var currentWidth = div.outerWidth(); // "1024";//
  var currentHeight = div.outerHeight(); // "768";//

  var availableHeight = window.innerHeight;
  var availableWidth = window.innerWidth;

  var scaleX = availableWidth / currentWidth;
  var scaleY = availableHeight / currentHeight;

  if (proportional) {
    scaleX = Math.min(scaleX, scaleY);
    scaleY = scaleX;
  }

  var translationX = Math.round((availableWidth - currentWidth * scaleX) / 2);
  var translationY = Math.round((availableHeight - currentHeight * scaleY) / 2);

  div.css({
    position: "fixed",
    left: "0px",
    top: "0px",
    "-webkit-transform":
      "translate(" +
      translationX +
      "px, " +
      translationY +
      "px) scale3d(" +
      scaleX +
      ", " +
      scaleY +
      ", 1)",
    "-webkit-transform-origin": "0 0",
  });
}

function initialize() {
  var div = $("#slide");
  fillDiv(div, true);

  if ("onorientationchange" in window) {
    console.log("Using orientationchange");
    // There seems to be a bug in some Android variants such that the
    // metrics like innerHeight and outerHeight (used in fillDiv above)
    // are not updated when the orientationEvent is triggered. The
    // half-second delay gives the browser a chance to update the
    // metrics before rescaling the div.
    $(window).bind("orientationchange", function () {
      setTimeout(function () {
        fillDiv(div, true);
      }, 250);
    });
  } else if ("ondeviceorientation" in window) {
    console.log("Using deviceorientation");
    // Unlike the event above this not limited to a horzontal/vertical
    // flip and will trigger for any device orientation movement
    $(window).bind("deviceorientation", function () {
      setTimeout(function () {
        fillDiv(div, true);
      }, 250);
    });
  } else {
    console.log("No orientation supported, fallback to resize");
    $(window).bind("resize", function () {
      fillDiv(div, true);
    });
  }
}

$(function () {
  // append global nav fragment
  getFragment();
  // initialize();
  //console.log(slide.find('.back'));
});

//$(window).load(initialize);
