(function ($) {
  window.tofi = {};
  var url = location.href,
    filename = url.split("/"),
    projectprefix = "sanofi-",
    slide = $("#content"),
    trackItems = {},
    sessionData = {},
    storageKey = "session-data",
    filenamePrefix = "Sanofi_Travel_Detailer_2026_",
    slideID = $("[data-slide-id]").data("slide-id"),
    is_uiwebview = false,
    HealthyController = HealthyController || {};
  // console.log(slideID);
  filename = filename[filename.length - 2];
  // console.log('Filename:', filename);
  window.tofi.logInteraction = function (trackingData, callback) {
    if (trackingData && trackingData.hasOwnProperty("type")) {
      const { type, trackId, isPopup, desc } = trackingData;
      //console.log(['logInteraction', trackingData]);
      try {
        var myCallClickStream = {};
        myCallClickStream.Popup_Opened_vod__c = isPopup;
        myCallClickStream.Track_Element_Id_vod__c = trackId;
        myCallClickStream.Track_Element_Description_vod__c = desc;
        myCallClickStream.Track_Element_Type_vod__c = type;
        com.veeva.clm.createRecord(
          "Call_Clickstream_vod__c",
          myCallClickStream,
          callback,
        );
      } catch (e) {
        // alert(e);
        console.error(e);
        callback();
      }
    } else {
      // console.log(['No ClickStream', trackingData]);
      callback();
    }
  };
  // Healthy controller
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
    navigate: function (url, trackItems, presentation) {
      //trackItems.type = trackItems.type ? trackItems.type : 'Main Navigation';
      if (is_uiwebview) {
        if (presentation) {
          window.tofi.logInteraction(trackItems, function () {
            document.location =
              "veeva:gotoSlide(" + url + ".zip, " + presentation + ")";
          });
        } else {
          window.tofi.logInteraction(trackItems, function () {
            document.location = "veeva:gotoSlide(" + url + ".zip)";
          });
        }
      } else {
        window.tofi.logInteraction(trackItems, function () {
          //console.log(`Navigating to:: ${url}`);
          document.location = "../" + url + "/index.html";
        });
      }
    },
  };

  $(".overlay").fadeOut(200);
  //	console.log(slideMap[slideID].slide);
  // TESTING
  // const MODE = 'DEV';

  // PRODUCTION
  // const MODE = "PROD"; <span class="back"></span>
  // append back button
  $("<span />", {
    class: "back",
  }).appendTo(slide);
  // append main nav
  $(".nav")
    .html(
      '<div class="menu nav-item" data-slide-ref="table_of_contents"></div>' +
        '<div class="menu nav-item" data-slide-ref="introduction_to_travel_health"></div>' +
        '<div class="menu nav-item" data-slide-ref="travel_vaccines"></div>' +
        '<div class="menu nav-item" data-slide-ref="pre_travel_consultation"></div>' +
        '<div class="menu nav-item" data-slide-ref="patient_resources"></div>' +
        '<div class="menu return nav-item" data-slide-ref="hcp_resources"></div>',
    )
    .parent()
    .append(
      '<span class="prev hotspot"></span><span class="next hotspot"></span>',
    );
  $(slide).append('<div class="references"></div>');

  // remove dots mask
  maskDotsExcludes.includes(slideID) ? slide.find(".bg-mask").hide() : null;
  // mask popup dots
  for (const [key, value] of Object.entries(slideMap)) {
    const current_slide = filename.replace(filenamePrefix, "");
    const _slide =
      current_slide.toLocaleLowerCase().indexOf("refs") !== -1
        ? value.ref
        : value.slide;
    // if (current_slide === _slide && value.isPopup) {
    //   $(".bg-mask").length < 1
    //     ? $("<span />", {class: "bg-mask pop"}).appendTo(slide)
    //     : null;
    // }
    if (!slideID && current_slide === value.slide) {
      slideID = key;
    }
  }

  $(".overlay").on("click", function () {
    $(this).fadeOut(50);
    $(".submenu, .subsubmenu").fadeOut(50).remove();
    $(".popup, .overlay, .study-popup").fadeOut(50);
    $(".popup .content").html();
    $("video").trigger("pause");
    $(".cta, .study-cta").show();
    $(".nav-dot").removeClass("inactive");
    $(".menu, .menu-label").removeClass("active");
  });

  $(".popup-cta").on("click", function () {
    if ($(this).hasClass("alt")) {
      $("#content .background").css(
        "background-image",
        "url('img/" + $(this).data("target") + ".png')",
      );
    } else {
      $("#content .background").css("background-image", "url('img/popup.png')");
    }
    $(".hotspot").hide();
    $(".popup-cta-close").show();
  });
  $(".popup-cta-close").on("click", function () {
    $("#content .background").css("background-image", "url('img/bg.png')");
    $(".hotspot").show();
    $(this).hide();
    $(".study-close").hide();
  });

  $(".study-design").on("click", function () {
    $(".hotspot").hide();
    $("#content .background").css(
      "background-image",
      "url('./shared/img/sd/" + $(this).data("target") + ".png')",
    );
    $(".study-close").show();
  });

  $(".study-close").on("click", function () {
    $(".hotspot").show();
    $(this).hide();
    $(".popup-cta-close").hide();
    $("#content .background").css("background-image", "url('img/bg.png')");
  });

  $("body").on("click", ".video-cta", function () {
    if (is_uiwebview) {
      ClickStream.prototype.trackEvent("Video", "Popup", "");
    }
    $(this).addClass("inactive");
    $(".popup .content").html(video);
    $(".popup, .overlay").fadeIn(100);
    $(".video-container, .video-popup, video").show();
  });
  $("body").on("click", ".video-play", function () {
    $("video")[0].play();
    $(this).hide();
  });

  $(".button").on("click", function () {
    $("#content .background").css(
      "background-image",
      "url('img/" + $(this).data("b-ref") + ".png')",
    );
    $(".button").hide();
    $(".nav div.menu.references").addClass("obscure");
    $(".popup-close").show();
  });

  $(".cta").on("click", function () {
    $("#content .background").css(
      "background-image",
      "url('img/" + $(this).data("b-ref") + ".png')",
    );
    $(".button").hide();
    $(".nav div.menu.references").addClass("obscure");
    console.log("Popup close has " + $(".popup-close").data("target"));
    $(".popup-close").show();
  });

  $(".popup").on("click", function () {
    $("#content .background").css(
      "background-image",
      "url('img/" + $(this).data("target") + ".png')",
    );
    $(".button").hide();
    $(".nav div.menu.references").addClass("obscure");
    console.log("Popup close has " + $(".popup-close").data("target"));
    $(".popup-close").show();
  });

  $(".study-cta").on("click", function () {
    $("#content .background").css(
      "background-image",
      "url('./shared/img/sd/study-design-" + $(this).data("sd-ref") + ".png')",
    );
    $(".mail").hide();
    $(".popup-close").show();
  });
  /*$('.a-z').on('click', function () {
		$('#content .background').css(
			'background-image',
			"url('./shared/img/az/glossary.png')"
		);
		$('#content').append('<div class="glossary-close hotspot"></div>');
		$('.glossary-close').show();
		$('.nav div.menu.references').addClass('obscure');
		$('.popup-close').show();
	});*/
  $("body").on("click", ".glossary-close", function () {
    $("#content .background").css("background-image", "url('img/bg.png')");
    $(".hotspot").show();
    $(this).hide();
  });

  $(".references").on("click", function () {
    var toSlideData = "";
    // console.log(slideID, slideMap[slideID]);
    if (slideID && slideMap[slideID].ref) {
      toSlideData = slideMap[slideID];
    } else {
      toSlideData = slideMap["quest"];
    }
    if (!$(this).hasClass("obscure")) {
      var toSlide = filenamePrefix + toSlideData.ref,
        name = toSlideData.name;
      HealthyController.setStorage("backRef", filename);
      trackItems = {
        type: "Reference Opened",
        trackId: toSlide,
        desc: "Opened From: " + filename,
        isPopup: toSlideData.isPopup,
      };
      HealthyController.navigate(toSlide, trackItems);
    }

    // navigateClickStream(toSlide, name);
    /* if (!$(this).hasClass('obscure')) {
			$('#content .background').css('background-image', "url('img/refs.png')");
			$('.nav div.menu.references').addClass('obscure');
			$('.hotspot, #state, #region').hide();
			$('.refs-close, .ref-link').show();
		} */
  });
  $(".refs-close").on("click", function () {
    $("#content .background").css(
      "background-image",
      "url('img/" + $(this).data("target") + ".png')",
    );
    $(this).hide();
    $(".nav div.menu.references").removeClass("obscure");
    $(".button, .refs, .hotspot, #state, #region").show();
    $(".study-close, .popup-cta-close, .ref-link").hide();
  });
  $(".popup-close").on("click", function () {
    console.log("Closing popup for " + $(this).data("target"));
    $("#content .background").css(
      "background-image",
      "url('img/" + $(this).data("target") + ".png')",
    );
    $(this).hide();
    $(".nav div.menu.references").removeClass("obscure");
    $(".button, .refs, .mail").show();
  });

  $("body").on("click", ".study-popup .popup-close", function () {
    $(".nav-dot").removeClass("inactive");
    $(".popup, .overlay").fadeOut(50);
    $(".cta, .patient-cta, .cta-custom, .study-cta").show();
    $(".tab-summary").removeClass("active");
    $(".tab-image").hide();
  });

  $("body").on(
    "click",
    ".popup .popup-close, .study-popup .popup-close",
    function () {
      $(".nav-dot").removeClass("inactive");
      $(".popup, .overlay, .study-popup").fadeOut(50);
      alert(".cta, .patient-cta, .cta-custom, .study-cta");
      $(".cta, .patient-cta, .cta-custom, .study-cta").show();
      $(".tab-summary").removeClass("active");
      $(".tab-image").hide();
    },
  );

  function handlePrevNexNav(isNext = true) {
    let totalSlides = navigation.length,
      index = navigation.indexOf(slideID),
      toSlide,
      name;
    // override
    index = slideID === "landscape_diseaseMechHighlights" ? 3 : index;
    if (isNext) {
      index = totalSlides === index + 1 ? 0 : index + 1;
      // console.log(index);
    } else {
      index = index < 1 ? index : index - 1;
    }

    toSlideData = slideMap[navigation[index]];
    toSlide = filenamePrefix + toSlideData.slide;
    name = toSlideData.name;
    trackItems = {
      type: "Navigation",
      trackId: toSlide,
      desc: isNext
        ? "GoTo Next Slide | From: " + filename
        : "GoTo Previous Slide | From: " + filename,
      isPopup: toSlideData.isPopup,
    };
    // navigateClickStream(toSlide, name);
    HealthyController.navigate(toSlide, trackItems);
    // console.log(name);
    /* if (!$.isEmptyObject(override)) {
			index = isNext
				? $.isEmptyObject(override.next)
					? index
					: navigation.indexOf(override.next)
				: $.isEmptyObject(override.prev)
				? index
				: navigation.indexOf(override.prev);
			// console.log(index);
		} */
    //console.log(toSlide, name);
    // return filenamePrefix + slideMap[navigation[index]].slide;
  }

  function JSnextSlide() {}

  window.tofi.gotoSlide = function (filename) {
    document.location = "veeva:gotoSlide(" + filename + ".zip)";
  };

  window.tofi.gotoCLMSlide = function (filename, clmId) {
    document.location = "veeva:gotoSlide(" + filename + ".zip, " + clmId + ")";
  };

  window.tofi.trackAndGoToSlide = function (type, currentFile, targetFile) {
    window.tofi.logInteraction(type, currentFile, function () {
      document.location = "veeva:gotoSlide(" + targetFile + ".zip)";
    });
  };

  $("body").on("click", ".nav-item", function (e) {
    let $this = $(this),
      reference = $this.data("slide-ref"),
      slide = filenamePrefix + slideMap[reference].slide,
      name = slideMap[reference].name,
      slideIsPopup = slideMap[reference].isPopup;
    // console.log(slide + ": " + name, slideMap[reference]);
    // console.log(slideMap[reference].slide);
    trackItems = {
      type: "Navigation",
      trackId: slide,
      desc: "GoTo Slide | From: " + filename,
      isPopup: slideIsPopup,
    };
    // return from PI slide
    /* if (reference == 'pi') {
			HealthyController.setStorage('backRef', filename);
		} */
    // activate back button
    $this.hasClass("return")
      ? HealthyController.setStorage("backRef", filename)
      : "";

    if (slideIsPopup) {
      const evt = $this.hasClass("vid") ? "Video" : "Popup";
      trackItems.type = evt;
      trackItems.desc = evt + " Opened | From: " + slide;
    }

    slide ? HealthyController.navigate(slide, trackItems) : "";
  });

  function trackAndNavigate(type, slide, name) {
    window.tofi.logInteraction(type, name, function () {
      //navigateClickStream(slide, name);
    });
  }
  function navigateClickStream(slide, name) {
    if (is_uiwebview) {
      if (typeof $(this).data("log-clickstream") !== "undefined") {
        ClickStream.prototype.trackEvent(
          $(this).data("log-clickstream"),
          "Navigation",
          name,
        );
      }
    }
    slide ? HealthyController.navigate(slide) : "";
  }

  // handle prev & next buttons
  slide.on("click", ".prev, .next", function () {
    $(this).hasClass("next") ? handlePrevNexNav() : handlePrevNexNav(false);
  });

  // handle back button
  const backRef = HealthyController.getStorage("backRef"),
    persistBackBtn = slideMap[slideID]
      ? slideMap[slideID].persistBackBtn
      : false;
  // console.log(persistBackBtn);
  // console.log(backRef);
  if (!persistBackBtn) {
    HealthyController.removeStorage("backRef");
  }
  if (backRef != null && backRef != undefined) {
    // show back button
    $(".back").fadeIn(250);
    slide.on("click", ".back, .overlay-player .close", function () {
      // window.tofi.gotoSlide(backRef);
      //console.log(backRef);
      persistBackBtn ? HealthyController.removeStorage("backRef") : "";
      const slideRef = slideMap[slideID];
      trackItems = {
        type: "Popup",
        trackId: backRef,
        desc: "Popup Closed | From: " + filename,
        isPopup: false,
      };
      if (slideRef && slideRef.name) {
        const popupHasVideo = slide.find(".player").length > 0;
        const evt = popupHasVideo ? "Video" : "Popup";
        //trackItems.type = evt
        trackItems.type = evt;
        trackItems.desc = evt + " Closed | From: " + filename;
        trackItems.isPopup = slideRef.isPopup;
        HealthyController.navigate(backRef, trackItems);
        /* window.tofi.logInteraction(trackItems, function () {
					HealthyController.navigate(backRef);
				}); */
      } else {
        HealthyController.navigate(backRef, trackItems);
      }
    });
  } else {
    $(".back").addClass("disabled");
  }
  window.tofi.loadPDF = function (filename) {
    var callback = function (result) {
      document.location = filename;
    };
    logInteraction("PDF View", filename, callback);
  };
  // track all PDFs
  $("a[href]").on("click", function (e) {
    e.preventDefault();
    const file_url = $(this).attr("href");
    const type = file_url.indexOf(".pdf") !== -1 ? "PDF" : "Website";

    trackItems = {
      type: type + " View",
      trackId: filename,
      desc: file_url,
      isPopup: false,
    };
    var callback = function (result) {
      document.location = file_url;
    };
    window.tofi.logInteraction(trackItems, callback);
    //console.log(trackItems);
  });

  window.tofi.getSurveyQuestions = function (callback) {
    com.veeva.clm.getDataForCurrentObject(
      "Presentation",
      "Survey_vod__c",
      function (result) {
        com.veeva.clm.getSurveyQuestions_Survey(
          result.Presentation.Survey_vod__c,
          callback,
        );
      },
    );
  };

  window.tofi.sendApprovedEmail = function (result) {
    templateSFID = result.Approved_Document_vod__c.ID;

    function getResult(result) {
      console.log(result);
    }

    function openAEPanel(result) {
      fragmentSFID = result.Approved_Document_vod__c.ID;
      // alert("OPEN AE DIALOGUE com.veeva.clm.launchApprovedEmail("+templateSFID+","+fragmentSFID+",getResult)");
      com.veeva.clm.launchApprovedEmail(templateSFID, fragmentSFID, getResult);
    }

    // alert("sendApprovedEmail with fragment id "+fragmentId+", template ID "+templateSFID+", and vaultID "+vaultId);
    com.veeva.clm.getApprovedDocument(vaultId, fragmentId, openAEPanel);
  };

  $(".mail").on("click", function () {
    fragmentId = $(this).data("fragment");
    com.veeva.clm.getApprovedDocument(
      vaultId,
      templateID,
      window.tofi.sendApprovedEmail,
    );
  });

  $(window).load(function () {
    // ClickStream.prototype.trackPage();

    $("body").addClass("on");
    //prevent ios frame from scrolling up and down when user swipes
    document.ontouchmove = function (event) {
      event.preventDefault();
    };

    // $("body").on('click touchstart', function (e) {
    //     // e.preventDefault(); e.stopPropagation();
    // });

    //speed up click events (removing 300ms delay)
    FastClick.attach(document.body);

    $("*[tofi-popup-target]").click(function () {
      var targetId = $(this).attr("tofi-popup-target");
      var trackId = $(this).attr("tofi-popup-target-track-id");
      var target = $("#" + targetId);

      if (targetId == "references") {
        var menu = $("#menu");
        menu.addClass("alt");
      }

      if (targetId == "slides") {
        var menu = $("#menu");
        menu.addClass("slides");

        var closeButton = $("#menu .option.slides-close");
        var closeTrackId = closeButton.attr("tofi-popup-target-track-id");

        closeButton.unbind().click(function () {
          window.tofi.logInteraction("Button", closeTrackId, function () {
            target.removeClass("show");
            menu.removeClass("slides");
          });
        });
      }

      window.tofi.logInteraction("Button", trackId, function () {
        target.addClass("show");
      });

      var closeButton = $("#" + targetId).find(".popupCloseButton");
      var closeTrackId = closeButton.attr("tofi-popup-target-track-id");

      closeButton.unbind().click(function () {
        window.tofi.logInteraction("Button", closeTrackId, function () {
          target.removeClass("show");

          if (targetId == "references") {
            var menu = $("#menu");
            menu.removeClass("alt");
          }
        });
      });
    });

    /* if (true || location.search.includes('debug')) {
			$('.study, .study, .reference, [data-slide], [data-slide-ref], a[href]')
				.css('background', 'red')
				.css('opacity', '0.4');

			$('.main-menu > li, .btn-nav, .back, .cslb-logo, .back-default')
				.css('background', 'blue')
				.css('opacity', '0.3');
		} */
  });
})(jQuery);
