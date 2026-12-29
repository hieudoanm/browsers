use browserverless_prototype::{network, renderer};
use std::env;
use std::error::Error;
use std::process::ExitCode;

fn usage(program: &str) {
    eprintln!("usage: {program} <input.html> <input.css> <output.png> [width height]");
}

fn run() -> Result<(), Box<dyn Error>> {
    let args: Vec<String> = env::args().collect();
    if args.len() != 4 && args.len() != 6 {
        usage(&args[0]);
        return Err("invalid arguments".into());
    }

    let width = if args.len() == 6 {
        args[4].parse::<usize>()?
    } else {
        800
    };
    let height = if args.len() == 6 {
        args[5].parse::<usize>()?
    } else {
        600
    };

    let html = network::read_text_file(&args[1])?;
    let css = network::read_text_file(&args[2])?;
    let canvas = renderer::render(&html, &css, width, height)?;
    renderer::save_png(&canvas, &args[3])?;
    println!("wrote {} ({}x{})", args[3], width, height);
    Ok(())
}

fn main() -> ExitCode {
    match run() {
        Ok(()) => ExitCode::SUCCESS,
        Err(error) => {
            eprintln!("error: {error}");
            ExitCode::FAILURE
        }
    }
}
