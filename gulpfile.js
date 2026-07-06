const gulp = require("gulp"),
  sass = require("gulp-sass")(require("sass")),
  log = require("fancy-log"),
  del = require("del"),
  fs = require("fs"),
  filter = require("gulp-filter"),
  zip = require("gulp-zip"),
  replace = require("gulp-string-replace"),
  foreach = require("gulp-foreach"),
  path = require("path"),
  print = require("gulp-print").default,
  tinypng = require("gulp-tinypng-compress"),
  imageResize = require("gulp-image-resize"),
  rename = require("gulp-rename"),
  workdir = "./",
  slides = "./slides",
  sharedFolderName = "CSLESQ_Cationorm_202607_Shared_Resources",
  shared = "./shared/" + sharedFolderName,
  outdir = "./zips/";

const paths = {
  srcSCSS: "./src/**/*.scss",
  distCSS: "shared/" + sharedFolderName + "/css",
};

gulp.task("style", function (done) {
  log("start scss ");
  gulp
    .src(paths.srcSCSS)
    .pipe(sass().on("error", sass.logError))
    .pipe(gulp.dest(paths.distCSS));
  log("done scss");
  done();
});

gulp.task("default", gulp.series("style"));

gulp.watch([paths.srcSCSS], gulp.series("style"));

function getFolders(dir) {
  return fs.readdirSync(dir).filter(function (file) {
    return fs.statSync(path.join(dir, file)).isDirectory() && file != "zipper";
  });
}

gulp.task("tinypng", function (done) {
  gulp
    .src("./slides/**/*.{png,jpg,jpeg}")
    .pipe(
      tinypng({
        key: "0d3zsHXUh4oD2G0j9TijSRpfUNEWVlEw",
        sigFile: ".tinypng-sigs",
        log: true,
        sameDest: true,
      })
    )
    .pipe(gulp.dest("./slides"));
  done();
});

function resize(done) {
  return gulp
    .src("./slides/**/img/bg.png")
    .pipe(
      rename(function (path) {
        return {
          dirname: path.dirname.substring(0, path.dirname.indexOf("img") - 1),
          basename: "thumb",
          extname: ".png",
        };
      })
    )
    .pipe(
      imageResize({
        width: 200,
      })
    )
    .pipe(gulp.dest("./slides"))
    .on("end", function () {
      log("done default");
      done();
    });
}

function filename(done) {
  //replace
  return gulp
    .src("./slides/**/index.html")
    .pipe(
      foreach(function (stream, file) {
        var filename = file.path.split("/");
        var fn = filename[filename.length - 2];
        log(fn);
        return (
          stream
            // .pipe(replace('<div id="fragment"></div>',
            //  '<div id="fragment"></div>\n<script type="text/javascript">var filename = '+fn+';</script>' ));
            .pipe(replace("var filename = ;", "var filename = '" + fn + "';"))
        );
        // .pipe(replace('var filename = \''+fn+'\';',
        // 'var filename = ;'))
      })
    )
    .pipe(gulp.dest("./slides"))
    .on("end", function () {
      log("done default");
      done();
    });
}

gulp.task("image-generator", function () {
  var imageKeyPattern = /-\$a1.*$/;
  return gulp
    .src("images/**/*$a1*.*")
    .pipe(
      foreach(function (stream, file) {
        var size = getDimensionsFromPath(file.path);
        return stream.pipe(
          responsive({
            "**/*$a1*.*": [
              {
                width: size.width * 2,
                skipOnEnlargement: true,
                rename: function (opt) {
                  opt.basename = opt.basename.replace(
                    imageKeyPattern,
                    "-extralarge@2x"
                  );
                  opt.dirname = "";
                  return opt;
                },
              },
            ],
          })
        );
      })
    )
    .pipe(gulp.dest("imagesGenerated/"));
});

function newStructureZip(folder, cb) {
  const f = filter(["**/*.js"], {restore: true});
  log("zip " + folder);
  return gulp
    .src([folder + "/**", "!" + folder + "/shared/**"])
    .pipe(f)
    .pipe(replace("is_uiwebview = false", "is_uiwebview = true"))
    .pipe(f.restore)
    .pipe(zip(folder + ".zip"))
    .pipe(gulp.dest(outdir))
    .on("end", function () {
      log("done default");
      cb();
    });
}

function oldStructureZip(folder, cb) {
  log("zip old structure" + folder);
  const f = filter(["**/*.js"], {restore: true});
  return gulp
    .src(folder + "/**", {base: workdir})
    .pipe(f)
    .pipe(replace("is_uiwebview = false", "is_uiwebview = true"))
    .pipe(f.restore)
    .pipe(zip(folder + ".zip"))
    .pipe(gulp.dest(outdir))
    .on("end", function () {
      log("done default");
      cb();
    });
}

/* remove old zip files */
function clean(done) {
  const deletedDirectoryPaths = del([outdir]);
  log(deletedDirectoryPaths + " deleted");
  /*call callback to signal gulp that task is done. Otherwise the following error message occurs:
    The following tasks did not complete: clean
    Did you forget to signal async completion?*/
  done();
}

/* create new zip files - if index.html exists create new zip structure without key message folder otherwise old zip structure containing folder*/
function zipping(done) {
  // get all folders inside project.devPath, if you need specific
  // folders maybe you should wrap them inside another
  newStructureZip(shared, done);

  var folders = getFolders(slides);
  return folders.map(function (folder) {
    var dir = slides + "/" + folder;
    var index = dir + "/index.html";
    log("check " + index);
    if (fs.existsSync(index)) {
      log("new file structure");
      return newStructureZip(dir, done);
    } else {
      return oldStructureZip(dir, done);
    }
  });
}

gulp.task("pack", gulp.series(clean, zipping));

exports.resize = resize;
exports.filename = filename;
